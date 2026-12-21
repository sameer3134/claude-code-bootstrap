# 7. Continuous Compliance Monitoring

_Reference example for the `09-7-continuous-compliance-monitoring` section. Loaded on demand from the main file._

```yaml
# {{CLOUD_PATH_CI}}compliance-check.yml
name: Compliance Checks

on:
  push:
    branches: [main, develop]
  pull_request:
  schedule:
    - cron: '0 0 * * *'  # Daily compliance check

jobs:
  compliance-scan:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: GDPR Compliance Check
      run: |
        python scripts/compliance/gdpr_checker.py
        
    - name: Security Headers Check
      run: |
        python scripts/compliance/security_headers.py
        
    - name: Dependency License Check
      run: |
        license-checker --onlyAllow 'MIT;Apache-2.0;BSD-3-Clause;ISC'
        
    - name: PII Detection Scan
      run: |
        # Scan for hardcoded PII
        python scripts/compliance/pii_scanner.py
        
    - name: Encryption Verification
      run: |
        # Verify all sensitive data is encrypted
        python scripts/compliance/encryption_checker.py
        
    - name: Generate Compliance Report
      if: always()
      run: |
        python scripts/compliance/generate_report.py > compliance-report.json
        
    - name: Upload Compliance Report
      uses: actions/upload-artifact@v3
      with:
        name: compliance-report
        path: compliance-report.json
```
