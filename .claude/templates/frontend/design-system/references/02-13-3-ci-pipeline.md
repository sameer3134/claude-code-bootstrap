# 13.3 CI Pipeline

_Reference example for the `02-13-3-ci-pipeline` section. Loaded on demand from the main file._

```yaml
steps:
  - name: Install
    run: npm ci
  - name: Lint
    run: {{FE_LINT_COMMAND}}
  - name: Test
    run: {{FE_TEST_COMMAND}}
  - name: Accessibility
    run: {{FE_A11Y_TOOL}} --ci
  - name: Build
    run: {{FE_BUILD_COMMAND}}
  - name: Visual Regression
    run: npx chromatic --exit-zero-on-changes
  - name: Publish (on tag)
    if: startsWith(github.ref, 'refs/tags/')
    run: npm publish --workspaces
```
