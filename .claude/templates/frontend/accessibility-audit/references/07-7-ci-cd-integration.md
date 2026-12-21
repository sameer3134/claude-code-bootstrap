# 7. CI/CD Integration

_Reference example for the `07-7-ci-cd-integration` section. Loaded on demand from the main file._

```yaml
# .github/workflows/accessibility.yml
name: Accessibility Tests

on: [push, pull_request]

jobs:
  a11y-tests:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup {{FE_RUNTIME}}
      uses: actions/setup-node@v3
      with:
        {{FE_RUNTIME}}-version: '18'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build application
      run: {{FE_BUILD_COMMAND}}
    
    - name: Start server
      run: |
        {{FE_START_COMMAND}} &
        {{FE_RUNNER}} wait-on http://localhost:3000
    
    - name: Run {{FE_A11Y_TOOL}} accessibility tests
      run: {{FE_RUNNER}} test:a11y
    
    - name: Run {{FE_A11Y_TOOL}} tests
      run: |
        {{FE_RUNNER}} {{FE_A11Y_TOOL}} http://localhost:3000 \
          --reporter cli \
          --standard WCAG2AA \
          --threshold 0
    
    - name: Run {{FE_A11Y_TOOL}} CI
      run: |
        npm install -g @{{FE_A11Y_TOOL}}/cli
        {{FE_A11Y_TOOL}} autorun --config={{FE_A11Y_TOOL}}rc.json
    
    - name: Upload accessibility report
      uses: actions/upload-artifact@v3
      if: always()
      with:
        name: accessibility-report
        path: |
          a11y-report.html
          {{FE_A11Y_TOOL}}-report.html
```
