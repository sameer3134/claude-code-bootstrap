# 2. Component Library Structure (Atomic Design)

_Reference example for the `01-2-component-library-structure-atomic-des` section. Loaded on demand from the main file._

```
{{FE_PATH_COMPONENTS}}/
  atoms/
    Button/
      Button.{{FE_EXT}}x       # Component implementation
      Button.styles.ts               # Style definitions
      Button.test.ts                 # Unit + interaction tests
      Button.stories.ts              # Storybook stories
      Button.a11y.test.ts            # Dedicated accessibility tests
      index.ts                       # Barrel export
    Text/
    Icon/
    Input/
    Badge/
    Avatar/
    Spinner/
    Divider/
  molecules/
    InputGroup/
    Card/
    FormField/
    MenuItem/
    SearchBar/
    Pagination/
    Breadcrumb/
  organisms/
    Header/
    Sidebar/
    DataTable/
    Form/
    Modal/
    CommandPalette/
    NavigationMenu/
  layouts/
    Stack/
    Grid/
    Container/
    Spacer/
    AspectRatio/
```
