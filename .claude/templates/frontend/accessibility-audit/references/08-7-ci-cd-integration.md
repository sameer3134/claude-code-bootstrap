# 7. CI/CD Integration

_Reference example for the `08-7-ci-cd-integration` section. Loaded on demand from the main file._

```bash
#!/bin/bash
# .husky/pre-commit

# Run accessibility tests on changed components
CHANGED_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(jsx?|tsx?)$')

if [ -n "$CHANGED_FILES" ]; then
    echo "Running accessibility tests on changed files..."
    {{FE_RUNNER}} test:a11y -- $CHANGED_FILES
    
    if [ $? -ne 0 ]; then
        echo "❌ Accessibility tests failed. Please fix issues before committing."
        exit 1
    fi
fi
```
