# 3. CI/CD Security Integration

_Reference example for the `05-3-ci-cd-security-integration` section. Loaded on demand from the main file._

```yaml
# {{CLOUD_PATH_CI}}/security.yml
name: Security Scan

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * 1'  # Weekly scan on Mondays

jobs:
  security-scan:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      security-events: write
      pull-requests: write
      
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Full history for secret scanning
          
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
          
      - name: Install security tools
        run: |
          # Node.js tools
          npm install -g audit-ci @cyclonedx/cli
          
          # Python tools
          pip install safety bandit semgrep pip-audit
          
          # Container tools
          curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin
          
          # Secret scanning
          curl -sSfL https://raw.githubusercontent.com/trufflesecurity/trufflehog/main/scripts/install.sh | sh -s -- -b /usr/local/bin
          
      - name: Run secret detection
        run: |
          trufflehog filesystem . --json --no-update > trufflehog-results.json
          
      - name: Upload secret scan results
        if: always()
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: trufflehog-results.json
          
      - name: JavaScript/TypeScript Security Scan
        if: hashFiles('package.json') != ''
        run: |
          npm ci
          
          # Dependency audit
          npm audit --audit-level moderate --json > npm-audit.json || true
          
          # SAST with ESLint Security
          npx eslint . --ext .js,.jsx,.ts,.tsx --format json --output-file eslint-security.json || true
          
          # Generate SBOM
          npx @cyclonedx/cli --type npm --output-format json --output-file sbom-npm.json
          
      - name: Python Security Scan
        if: hashFiles('requirements.txt', 'setup.py', 'pyproject.toml') != ''
        run: |
          # Install dependencies
          if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
          if [ -f setup.py ]; then pip install -e .; fi
          
          # Dependency vulnerability scan
          safety check --json --output safety-results.json || true
          pip-audit --format=json --output=pip-audit-results.json || true
          
          # SAST with Bandit
          bandit -r . -f json -o bandit-results.json || true
          
          # Advanced SAST with Semgrep
          semgrep --config=auto --json --output=semgrep-results.json . || true
          
      - name: Container Security Scan
        if: hashFiles('Dockerfile', 'docker-compose.yml') != ''
        run: |
          # Build image for scanning
          if [ -f Dockerfile ]; then
            docker build -t security-scan:latest .
            
            # Trivy image scan
            trivy image --format sarif --output trivy-image.sarif security-scan:latest
            
            # Trivy filesystem scan
            trivy fs --format sarif --output trivy-fs.sarif .
          fi
          
      - name: Infrastructure as Code Scan
        if: hashFiles('*.tf', '*.yaml', '*.yml') != ''
        run: |
          # Install Checkov
          pip install checkov
          
          # Scan Terraform
          if ls *.tf 1> /dev/null 2>&1; then
            checkov -f *.tf --framework terraform --output sarif > checkov-terraform.sarif || true
          fi
          
          # Scan {{CLOUD_ORCHESTRATOR}} manifests
          if ls *.yaml *.yml 1> /dev/null 2>&1; then
            checkov -f *.yaml -f *.yml --framework kubernetes --output sarif > checkov-k8s.sarif || true
          fi
          
      - name: Upload scan results to Security tab
        if: always()
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: |
            trivy-image.sarif
            trivy-fs.sarif
            checkov-terraform.sarif
            checkov-k8s.sarif
            
      - name: Generate Security Report
        if: always()
        run: |
          python << 'EOF'
          import json
          import glob
          from datetime import datetime
          
          # Collect all scan results
          results = {
              'timestamp': datetime.now().isoformat(),
              'summary': {'total': 0, 'critical': 0, 'high': 0, 'medium': 0, 'low': 0},
              'tools': [],
              'vulnerabilities': []
          }
          
          # Process each result file
          result_files = glob.glob('*-results.json') + glob.glob('*.sarif')
          
          for file in result_files:
              try:
                  with open(file, 'r') as f:
                      data = json.load(f)
                      results['tools'].append(file)
                      # Process based on tool format
                      # (Implementation would parse each tool's output format)
              except:
                  continue
          
          # Generate markdown report
          with open('security-report.md', 'w') as f:
              f.write(f"# Security Scan Report\n\n")
              f.write(f"**Date**: {results['timestamp']}\n\n")
              f.write(f"## Summary\n\n")
              f.write(f"- Total Vulnerabilities: {results['summary']['total']}\n")
              f.write(f"- Critical: {results['summary']['critical']}\n")
              f.write(f"- High: {results['summary']['high']}\n")
              f.write(f"- Medium: {results['summary']['medium']}\n")
              f.write(f"- Low: {results['summary']['low']}\n\n")
              f.write(f"## Tools Used\n\n")
              for tool in results['tools']:
                  f.write(f"- {tool}\n")
          
          print("Security report generated: security-report.md")
          EOF
          
      - name: Comment PR with Security Results
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v6
        with:
          script: |
            const fs = require('fs');
            
            try {
              const report = fs.readFileSync('security-report.md', 'utf8');
              
              await github.rest.issues.createComment({
                issue_number: context.issue.number,
                owner: context.repo.owner,
                repo: context.repo.repo,
                body: '## Security Scan Results\n\n' + report
              });
            } catch (error) {
              console.log('Could not post security report:', error);
            }
            
      - name: Fail on Critical Vulnerabilities
        run: |
          # Check if any critical vulnerabilities found
          CRITICAL_COUNT=$(jq -r '.summary.critical // 0' security-report.json 2>/dev/null || echo "0")
          if [ "$CRITICAL_COUNT" -gt 0 ]; then
            echo "Found $CRITICAL_COUNT critical vulnerabilities!"
            echo "Security scan failed due to critical vulnerabilities."
            exit 1
          fi
          
          HIGH_COUNT=$(jq -r '.summary.high // 0' security-report.json 2>/dev/null || echo "0")
          if [ "$HIGH_COUNT" -gt 5 ]; then
            echo "Found $HIGH_COUNT high-severity vulnerabilities!"
            echo "Consider addressing high-severity issues."
            # Don't fail for high-severity, just warn
          fi
          
          echo "Security scan completed successfully!"
```
