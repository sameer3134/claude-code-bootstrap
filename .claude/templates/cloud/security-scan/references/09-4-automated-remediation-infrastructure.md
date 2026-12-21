# 4. Automated Remediation (Infrastructure)

_Reference example for the `09-4-automated-remediation-infrastructure` section. Loaded on demand from the main file._

```yaml
# {{CLOUD_PATH_CI}}/security-pipeline.yml
name: Integrated Security Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  security-scan:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    # 1. Code Security Scanning
    - name: Run Bandit Security Scan
      run: |
        pip install bandit[toml]
        bandit -r . -f sarif -o bandit-results.sarif
    
    - name: Run Semgrep Security Scan
      uses: returntocorp/semgrep-action@v1
      with:
        config: auto
        generateSarif: "1"
    
    # 2. Dependency Security Scanning
    - name: Run Safety Check
      run: |
        pip install safety
        safety check --json --output safety-results.json
    
    - name: Run npm audit
      if: hashFiles('package.json') != ''
      run: |
        npm audit --audit-level high --json > npm-audit-results.json
    
    # 3. Container Security Scanning
    - name: Build Container
      run: docker build -t app:security-test .
    
    - name: Run Trivy Container Scan
      uses: aquasecurity/trivy-action@master
      with:
        image-ref: 'app:security-test'
        format: 'sarif'
        output: 'trivy-results.sarif'
    
    # 4. Infrastructure Security Scanning
    - name: Run Checkov IaC Scan
      uses: bridgecrewio/checkov-action@master
      with:
        directory: .
        output_format: sarif
        output_file_path: checkov-results.sarif
    
    # 5. Secret Scanning
    - name: Run TruffleHog Secret Scan
      uses: trufflesecurity/trufflehog@main
      with:
        path: ./
        base: main
        head: HEAD
        extra_args: --format=sarif --output=trufflehog-results.sarif
    
    # 6. Upload Security Results
    - name: Upload SARIF results to GitHub
      uses: github/codeql-action/upload-sarif@v2
      with:
        sarif_file: |
          bandit-results.sarif
          semgrep.sarif
          trivy-results.sarif
          checkov-results.sarif
          trufflehog-results.sarif
    
    # 7. Security Test Integration
    - name: Run Security Tests
      run: |
        pytest {{PATH_TESTS}}/security/ -v --cov={{PATH_SRC}}/security
        
    # 8. Generate Security Report
    - name: Generate Security Dashboard
      run: |
        python scripts/generate_security_report.py \
          --bandit bandit-results.sarif \
          --semgrep semgrep.sarif \
          --trivy trivy-results.sarif \
          --safety safety-results.json \
          --output security-dashboard.html
    
    - name: Upload Security Dashboard
      uses: actions/upload-artifact@v3
      with:
        name: security-dashboard
        path: security-dashboard.html

  penetration-testing:
    runs-on: ubuntu-latest
    needs: security-scan
    if: github.ref == 'refs/heads/main'
    steps:
    - uses: actions/checkout@v4
    
    # Start application for dynamic testing
    - name: Start Application
      run: |
        docker-compose -f docker-compose.test.yml up -d
        sleep 30  # Wait for startup
    
    # OWASP ZAP Dynamic Testing
    - name: Run OWASP ZAP Scan
      uses: zaproxy/action-full-scan@v0.4.0
      with:
        target: 'http://localhost:8000'
        rules_file_name: '.zap/rules.tsv'
        cmd_options: '-a -j -m 10 -T 60'
        
    # API Security Testing
    - name: Run API Security Tests
      run: |
        pip install requests pytest
        pytest {{PATH_TESTS}}/api_security/ -v
```
