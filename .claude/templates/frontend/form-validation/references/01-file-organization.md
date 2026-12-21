# File Organization

_Reference example for the `01-file-organization` section. Loaded on demand from the main file._

```
{{FE_PATH_SRC}}/
  {{FE_PATH_COMPONENTS}}/forms/
    shared/            # Reusable input primitives (TextInput, Select, Checkbox, etc.)
    wizards/           # Multi-step form containers
    dynamic/           # Schema-driven form renderers
  {{FE_PATH_HOOKS}}/
    useFormDefaults.{{FE_EXT}}
    useFieldValidation.{{FE_EXT}}
    useFormSubmission.{{FE_EXT}}
    useWizardState.{{FE_EXT}}
    useFileUpload.{{FE_EXT}}
  {{FE_PATH_UTILS}}/validation/
    schemas/           # Zod/Yup/Joi schema definitions
    messages/          # i18n error message catalogs
    transforms.{{FE_EXT}}
```
