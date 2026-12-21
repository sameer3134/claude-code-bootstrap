# Complete Cloud-Native Deployment Workflow

_Reference example for the `22-complete-cloud-native-deployment-workflo` section. Loaded on demand from the main file._

```yaml
# {{CLOUD_PATH_CI}}/{{CLOUD_ORCHESTRATOR}}-deployment.yml
name: {{CLOUD_ORCHESTRATOR}} Deployment Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  CLUSTER_NAME: production-cluster

jobs:
  deploy-to-kubernetes:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: read
      id-token: write
    
    steps:
    - name: Checkout repository
      uses: actions/checkout@v4
    
    # 1. Setup kubectl and helm
    - name: Setup kubectl
      uses: azure/setup-kubectl@v3
      with:
        version: 'v1.28.0'
    
    - name: Setup {{CLOUD_PACKAGE_MANAGER}}
      uses: azure/setup-helm@v3
      with:
        version: 'v3.12.0'
    
    # 2. Authenticate with cluster
    - name: Configure {{CLOUD_PROVIDER}} credentials
      uses: aws-actions/configure-aws-credentials@v2
      with:
        role-to-assume: ${{ secrets.AWS_ROLE_TO_ASSUME }}
        aws-region: us-west-2
    
    - name: Update kubeconfig
      run: |
        aws eks update-kubeconfig --region us-west-2 --name ${{ env.CLUSTER_NAME }}
    
    # 3. Validate manifests
    - name: Validate {{CLOUD_ORCHESTRATOR}} manifests
      run: |
        # Validate syntax
        kubectl --dry-run=client apply -f {{CLOUD_PATH_K8S}}/
        
        # Security validation with kubesec
        {{CLOUD_RUN_COMMAND}} --rm -v $(pwd):/workspace kubesec/kubesec:latest scan /workspace/{{CLOUD_PATH_K8S}}/*.yaml
        
        # Policy validation with OPA Gatekeeper
        conftest verify --policy opa-policies/ {{CLOUD_PATH_K8S}}/
    
    # 4. Deploy to staging
    - name: Deploy to staging
      if: github.ref == 'refs/heads/develop'
      run: |
        # Update image tags
        sed -i "s|registry.company.com/api:.*|registry.company.com/api:${{ github.sha }}|g" {{CLOUD_PATH_K8S}}/api-deployment.yaml
        sed -i "s|registry.company.com/frontend:.*|registry.company.com/frontend:${{ github.sha }}|g" {{CLOUD_PATH_K8S}}/frontend-deployment.yaml
        
        # Apply manifests to staging namespace
        {{CLOUD_DEPLOY_COMMAND}} -f {{CLOUD_PATH_K8S}}/ --namespace=staging
        
        # Wait for rollout to complete
        kubectl rollout status {{CLOUD_PATH_DEPLOY}}/api-deployment --namespace=staging --timeout=300s
        kubectl rollout status {{CLOUD_PATH_DEPLOY}}/frontend-deployment --namespace=staging --timeout=300s
    
    # 5. Run integration tests
    - name: Run integration tests
      if: github.ref == 'refs/heads/develop'
      run: |
        # Wait for services to be ready
        kubectl wait --for=condition=ready pod -l app=api --namespace=staging --timeout=300s
        
        # Get service URLs
        API_URL=$({{CLOUD_STATUS_COMMAND}} service api-service --namespace=staging -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
        
        # Run tests from /test-harness
        {{TEST_COMMAND}} tests/integration/ --api-url="http://${API_URL}:8000" -v
    
    # 6. Deploy to production (on main branch)
    - name: Deploy to production
      if: github.ref == 'refs/heads/main'
      run: |
        # Update image tags
        sed -i "s|registry.company.com/api:.*|registry.company.com/api:${{ github.sha }}|g" {{CLOUD_PATH_K8S}}/api-deployment.yaml
        sed -i "s|registry.company.com/frontend:.*|registry.company.com/frontend:${{ github.sha }}|g" {{CLOUD_PATH_K8S}}/frontend-deployment.yaml
        
        # Apply manifests to production namespace with rolling update
        {{CLOUD_DEPLOY_COMMAND}} -f {{CLOUD_PATH_K8S}}/ --namespace=production
        
        # Monitor rollout
        kubectl rollout status {{CLOUD_PATH_DEPLOY}}/api-deployment --namespace=production --timeout=600s
        kubectl rollout status {{CLOUD_PATH_DEPLOY}}/frontend-deployment --namespace=production --timeout=600s
        
        # Verify deployment health
        {{CLOUD_STATUS_COMMAND}} pods --namespace=production -l app=api
        {{CLOUD_STATUS_COMMAND}} pods --namespace=production -l app=frontend
    
    # 7. Post-deployment verification
    - name: Post-deployment verification
      if: github.ref == 'refs/heads/main'
      run: |
        # Health checks
        kubectl exec -n production {{CLOUD_PATH_DEPLOY}}/api-deployment -- curl -f http://localhost:8000/health
        
        # Performance baseline check
        kubectl run --rm -i --tty load-test --image=loadimpact/k6:latest --restart=Never -- run - <<EOF
        import http from 'k6/http';
        import { check } from 'k6';
        
        export let options = {
          stages: [
            { duration: '2m', target: 100 },
            { duration: '5m', target: 100 },
            { duration: '2m', target: 0 },
          ],
        };
        
        export default function () {
          let response = http.get('http://api-service.production.svc.cluster.local:8000/health');
          check(response, {
            'status is 200': (r) => r.status === 200,
            'response time < 500ms': (r) => r.timings.duration < 500,
          });
        }
        EOF
    
    # 8. Cleanup on failure
    - name: Rollback on failure
      if: failure()
      run: |
        # Rollback to previous version
        kubectl rollout undo {{CLOUD_PATH_DEPLOY}}/api-deployment --namespace=production
        kubectl rollout undo {{CLOUD_PATH_DEPLOY}}/frontend-deployment --namespace=production
        
        # Notify team
        echo "Deployment failed and rolled back" >> $GITHUB_STEP_SUMMARY
```
