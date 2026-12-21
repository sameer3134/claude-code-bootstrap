# 4. Integration with Generated Code

_Reference example for the `20-4-integration-with-generated-code` section. Loaded on demand from the main file._

```yaml
# Configuration for /security-scan after API scaffold
security_scan:
  target: "localhost:8000"
  authentication_endpoints:
    - "/{{BE_PATH_API}}/v1/auth/login"
    - "/{{BE_PATH_API}}/v1/auth/refresh"
  protected_endpoints:
    - "/{{BE_PATH_API}}/v1/users/me"
    - "/{{BE_PATH_API}}/v1/users/{id}"
  vulnerability_tests:
    - jwt_token_validation
    - sql_injection
    - xss_prevention
    - rate_limiting
```
