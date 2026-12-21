# 3. CI/CD Security Integration

_Reference example for the `06-3-ci-cd-security-integration` section. Loaded on demand from the main file._

```yaml
# {{CLOUD_PATH_CI}}/auto-remediation.yml
name: Automated Security Remediation

on:
  schedule:
    - cron: '0 6 * * 2'  # Weekly on Tuesdays
  workflow_dispatch:
    inputs:
      fix_type:
        description: 'Type of fixes to apply'
        required: true
        default: 'dependencies'
        type: choice
        options:
        - dependencies
        - secrets
        - config
        - all

jobs:
  auto-remediation:
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
      
    steps:
      - uses: actions/checkout@v4
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          
      - name: Set up Node.js
        if: hashFiles('package.json') != ''
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          
      - name: Auto-fix npm dependencies
        if: contains(github.event.inputs.fix_type, 'dependencies') || contains(github.event.inputs.fix_type, 'all')
        run: |
          if [ -f package.json ]; then
            npm audit fix --force
            npm update
          fi
          
      - name: Auto-fix Python dependencies
        if: contains(github.event.inputs.fix_type, 'dependencies') || contains(github.event.inputs.fix_type, 'all')
        run: |
          if [ -f requirements.txt ]; then
            pip install pip-tools
            pip-compile --upgrade requirements.in
          fi
          
      - name: Remove detected secrets
        if: contains(github.event.inputs.fix_type, 'secrets') || contains(github.event.inputs.fix_type, 'all')
        run: |
          # Install git-filter-repo
          pip install git-filter-repo
          
          # Create backup branch
          git checkout -b security-remediation-$(date +%Y%m%d)
          
          # Remove common secret patterns (be very careful with this)
          echo "Warning: This would remove secrets from git history"
          echo "Manual review required for production use"
          
      - name: Update security configurations
        if: contains(github.event.inputs.fix_type, 'config') || contains(github.event.inputs.fix_type, 'all')
        run: |
          # Add .gitignore entries for common secret files
          cat >> .gitignore << 'EOF'
          
          # Security - ignore potential secret files
          .env
          .env.local
          .env.*.local
          *.pem
          *.key
          *.p12
          *.pfx
          {{PATH_CONFIG}}/secrets.yml
          {{PATH_CONFIG}}/database.yml
          EOF
          
          # Update Docker security
          if [ -f Dockerfile ]; then
            # Add security improvements to Dockerfile
            echo "RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup" >> Dockerfile.security
            echo "USER appuser" >> Dockerfile.security
          fi
          
      - name: Create Pull Request
        uses: peter-evans/create-pull-request@v5
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          commit-message: 'security: automated vulnerability remediation'
          title: 'Automated Security Fixes'
          body: |
            ## Automated Security Remediation
            
            This PR contains automated fixes for security vulnerabilities:
            
            ### Changes Made
            - Updated vulnerable dependencies
            - Added security configurations
            - Improved .gitignore for secrets
            
            ### Manual Review Required
            - [ ] Verify all dependency updates are compatible
            - [ ] Test application functionality
            - [ ] Review any secret removal changes
            
            **Important**: Always test thoroughly before merging automated security fixes.
          branch: security/automated-fixes
          delete-branch: true
```
