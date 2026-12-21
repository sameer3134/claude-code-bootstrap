# 4. Integration with Generated Code

_Reference example for the `19-4-integration-with-generated-code` section. Loaded on demand from the main file._

```yaml
# After running /api-scaffold, use this with /test-harness
test_config:
  api_base_url: "http://localhost:8000"
  test_database: "postgresql://test:test@localhost:5432/test_db"
  authentication:
    test_user: "test@example.com"
    test_password: "testpassword123"
  
  endpoints_to_test:
    - POST /{{BE_PATH_API}}/v1/users/
    - POST /{{BE_PATH_API}}/v1/auth/login
    - GET /{{BE_PATH_API}}/v1/users/me
    - GET /{{BE_PATH_API}}/v1/users/{id}
```
