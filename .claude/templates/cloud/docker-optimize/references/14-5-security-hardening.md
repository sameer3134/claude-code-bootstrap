# 5. Security Hardening

_Reference example for the `14-5-security-hardening` section. Loaded on demand from the main file._

```yaml
# {{CLOUD_PATH_CI}}/docker-security.yml
name: {{CLOUD_CONTAINER_TOOL}} Security Scan

on:
  push:
    paths:
      - '{{CLOUD_PATH_DOCKERFILE}}*'
      - '.dockerignore'

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: '${{ github.repository }}:${{ github.sha }}'
          format: 'sarif'
          output: 'trivy-results.sarif'
          severity: 'CRITICAL,HIGH'
          
      - name: Upload Trivy scan results
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'
          
      - name: Run Hadolint
        uses: hadolint/hadolint-action@v3.1.0
        with:
          dockerfile: {{CLOUD_PATH_DOCKERFILE}}
          format: sarif
          output-file: hadolint-results.sarif
          
      - name: Upload Hadolint scan results
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: hadolint-results.sarif
```
