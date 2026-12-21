# Step 10: Validation and Integration

_Reference example for the `07-step-10-validation-and-integration` section. Loaded on demand from the main file._

```bash
# 1. Type check — ensure no {{FE_LANGUAGE}} errors
{{FE_BUILD_COMMAND}} --noEmit

# 2. Lint — ensure code style compliance
{{FE_LINT_COMMAND}} {{FE_PATH_COMPONENTS}}/<ComponentName>/

# 3. Test — ensure all tests pass
{{FE_TEST_COMMAND}} {{FE_PATH_COMPONENTS}}/<ComponentName>/

# 4. Build — ensure the component does not break the production bundle
{{FE_BUILD_COMMAND}}

# 5. Start — smoke test in the dev server
{{FE_START_COMMAND}}
```
