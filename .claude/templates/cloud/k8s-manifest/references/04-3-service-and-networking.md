# 3. Service and Networking

_Reference example for the `04-3-service-and-networking` section. Loaded on demand from the main file._

```yaml
apiVersion: networking.{{CLOUD_ORCHESTRATOR}}.io/v1
kind: Ingress
metadata:
  name: ${APP_NAME}
  namespace: ${NAMESPACE}
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    {{CLOUD_INGRESS}}.ingress.kubernetes.io/rate-limit: "100"
    {{CLOUD_INGRESS}}.ingress.kubernetes.io/ssl-redirect: "true"
    {{CLOUD_INGRESS}}.ingress.kubernetes.io/force-ssl-redirect: "true"
spec:
  ingressClassName: {{CLOUD_INGRESS}}
  tls:
  - hosts:
    - ${DOMAIN}
    secretName: ${APP_NAME}-tls
  rules:
  - host: ${DOMAIN}
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: ${APP_NAME}
            port:
              name: http
```
