---
model: claude-sonnet-4-0
complexity: intermediate
priority: high
tags: ["scaffold", "frontend", "components", "design-system"]
depends_on: []
chains_to: []
skip_if: ["no_frontend"]
version: 1.0.0

---

## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

# Component Scaffold Generator

Generate a production-ready, fully-typed, accessible frontend component with all supporting files based on the Self-Hydrating system's conventions.

## Arguments

$ARGUMENTS — A natural-language description of the component to scaffold. Should include the component name, its type, and a brief description of its purpose. Example: `"UserProfileCard — a data display component that shows avatar, name, role, and status badge"`

---

## Step 1: Parse Component Requirements

From $ARGUMENTS, determine:

1. **Component Name** — PascalCase for the component, conforming to {{NAMING_CONVENTION}}
2. **Component Type** — one of the following:
   - `page` — A routable view that corresponds to a URL path
   - `layout` — A structural wrapper providing consistent chrome (nav, sidebar, footer)
   - `feature` — A self-contained business-logic unit composed of multiple UI primitives
   - `ui-primitive` — A low-level, highly-reusable presentational building block
   - `form` — An input-gathering component with validation and submission logic
   - `modal` — An overlay dialog with focus trapping and dismissal behavior
   - `data-display` — A read-only component for rendering structured data (tables, cards, lists)
3. **Description** — What the component does and why it exists
4. **Data Dependencies** — What props, API calls, or store slices the component needs

If the type is ambiguous, ask the user before proceeding. Never guess.

---

## Step 2: Generate File Structure

Create files following {{FE_FRAMEWORK}} idioms and the project's {{FILE_NAMING_CONVENTION}} convention.

### Base structure for all component types:

```
{{FE_PATH_COMPONENTS}}/
  <ComponentName>/
    <ComponentName>.{{FE_EXT}}x        # Main component file
    <ComponentName>.types.{{FE_EXT}}    # Props, state, and internal type definitions
    <ComponentName>.styles.{{FE_EXT}}   # Styling logic ({{FE_STYLE_SYSTEM}})
    <ComponentName>.test.{{FE_EXT}}x    # Unit and interaction tests
    <ComponentName>.stories.{{FE_EXT}}x # Storybook stories
    <ComponentName>.utils.{{FE_EXT}}    # Component-specific helper functions
    index.{{FE_EXT}}                    # Barrel export
```

### Additional files by component type:

| Type           | Extra files                                                                             |
|----------------|-----------------------------------------------------------------------------------------|
| `page`         | `{{FE_PATH_PAGES}}/<PageName>/loader.{{FE_EXT}}` for data fetching                 |
| `layout`       | `<LayoutName>.slots.{{FE_EXT}}` defining named insertion points                    |
| `feature`      | `<FeatureName>.hook.{{FE_EXT}}` for business logic extraction                      |
| `form`         | `<FormName>.schema.{{FE_EXT}}` for validation, `<FormName>.hook.{{FE_EXT}}`   |
| `modal`        | `<ModalName>.hook.{{FE_EXT}}` for open/close/focus-trap logic                      |
| `data-display` | `<DisplayName>.columns.{{FE_EXT}}` or `<DisplayName>.fields.{{FE_EXT}}`       |

---

## Step 3: Component Implementation

### 3a. Type Definitions — `<ComponentName>.types.{{FE_EXT}}`

Define all types with strict {{FE_LANGUAGE}} typing. Never use `any`.

> Full {{FE_LANGUAGE}} example (40 lines) is in [references/01-3a-type-definitions-componentname-types-.md](references/01-3a-type-definitions-componentname-types-.md). Read it when you need the details.

### 3b. Main Component — `<ComponentName>.{{FE_EXT}}x`

> Full {{FE_LANGUAGE}}x example (68 lines) is in [references/02-3b-main-component-componentname-fe-ext-x.md](references/02-3b-main-component-componentname-fe-ext-x.md). Read it when you need the details.

### 3c. Barrel Export — `index.{{FE_EXT}}`

```{{FE_LANGUAGE}}
export { <ComponentName>, default } from './<ComponentName>';
export type { <ComponentName>Props, <ComponentName>Events } from './<ComponentName>.types';
```

---

## Step 4: Styling — `<ComponentName>.styles.{{FE_EXT}}`

Use {{FE_STYLE_SYSTEM}} following the project's design token conventions.

> Full {{FE_LANGUAGE}} example (21 lines) is in [references/03-step-4-styling-componentname-styles-fe-e.md](references/03-step-4-styling-componentname-styles-fe-e.md). Read it when you need the details.

---

## Step 5: State Management Integration

If the component needs global or shared state, integrate with {{FE_STATE_MANAGER}}.

### For `feature` and `page` components — create a dedicated hook:

> Full {{FE_LANGUAGE}} example (22 lines) is in [references/04-for-feature-and-page-components-create-a.md](references/04-for-feature-and-page-components-create-a.md). Read it when you need the details.

### For `ui-primitive` components:

Do NOT connect to {{FE_STATE_MANAGER}} directly. Accept data exclusively through props. State management is the responsibility of the parent `feature` or `page` component. This keeps primitives portable and testable.

---

## Step 6: Test File — `<ComponentName>.test.{{FE_EXT}}x`

Use {{FE_TEST_FRAMEWORK}}. Every component MUST have tests covering rendering, interaction, accessibility, and edge cases.

> Full {{FE_LANGUAGE}}x example (105 lines) is in [references/05-step-6-test-file-componentname-test-fe-e.md](references/05-step-6-test-file-componentname-test-fe-e.md). Read it when you need the details.

Run tests: `{{FE_TEST_COMMAND}} <ComponentName>`

---

## Step 7: Storybook Stories — `<ComponentName>.stories.{{FE_EXT}}x`

> Full {{FE_LANGUAGE}}x example (71 lines) is in [references/06-step-7-storybook-stories-componentname-s.md](references/06-step-7-storybook-stories-componentname-s.md). Read it when you need the details.

---

## Step 8: Accessibility Checklist

Before marking this component as complete, verify every item:

- [ ] **ARIA role** — Component uses the correct WAI-ARIA role for its type
- [ ] **ARIA label** — `aria-label` or `aria-labelledby` is present on the root interactive element
- [ ] **ARIA states** — Dynamic states (`aria-expanded`, `aria-selected`, `aria-checked`, `aria-disabled`) update correctly
- [ ] **Keyboard navigation** — All interactive elements reachable via Tab; activation via Enter/Space
- [ ] **Focus management** — Focus is trapped inside modals; focus returns to trigger on close
- [ ] **Focus visibility** — `:focus-visible` styles are distinct and meet 3:1 contrast ratio
- [ ] **Color contrast** — All text meets WCAG 2.1 AA (4.5:1 normal text, 3:1 large text)
- [ ] **Screen reader** — Tested with at least one screen reader (VoiceOver, NVDA, or JAWS)
- [ ] **Reduced motion** — Animations respect `prefers-reduced-motion: reduce`
- [ ] **Zoom** — Component is usable at 200% browser zoom without horizontal scroll
- [ ] **Error identification** — Form errors are programmatically associated with their fields via `aria-describedby`

Run automated a11y audit: `{{FE_A11Y_TOOL}} <ComponentName>`

---

## Step 9: Performance Patterns

Apply the following patterns based on component type and data volume:

### Lazy Loading (for `page` and `feature` types)

```{{FE_LANGUAGE}}x
// {{FE_FRAMEWORK}} lazy loading — only load this component when the route or feature is activated
// Use {{FE_BUNDLER}} code splitting to create a separate chunk

const <ComponentName> = lazy(() =>
  import('{{FE_PATH_COMPONENTS}}/<ComponentName>/<ComponentName>')
);

// Wrap in Suspense with a skeleton fallback at the usage site:
// <Suspense fallback={<<ComponentName>Skeleton />}>
//   <<ComponentName> {...props} />
// </Suspense>
```

### Memoization (for `ui-primitive` and `data-display` types)

```{{FE_LANGUAGE}}x
// Memoize the component to prevent re-renders when props are unchanged
// Only apply when profiling shows unnecessary re-renders — do not pre-optimize

export const <ComponentName> = memo(function <ComponentName>(props: <ComponentName>Props) {
  // Component body
});

// For expensive derived data inside the component:
// const processed = useMemo(() => expensiveTransform(data), [data]);

// For stable callback references passed to children:
// const handleClick = useCallback((id: string) => { /* ... */ }, [dependency]);
```

### Virtualization (for `data-display` with large lists)

```{{FE_LANGUAGE}}x
// When rendering 100+ items, use windowed rendering to keep DOM node count low
// Only render items currently visible in the viewport plus a small overscan buffer

// import { useVirtualizer } from '{{FE_FRAMEWORK}}-virtual'; // or equivalent

// const virtualizer = useVirtualizer({
//   count: items.length,
//   getScrollElement: () => scrollContainerRef.current,
//   estimateSize: () => ROW_HEIGHT,
//   overscan: 5,
// });
```

---

## Step 10: Validation and Integration

After generating all files, run the following verification steps:

> Full bash example (14 lines) is in [references/07-step-10-validation-and-integration.md](references/07-step-10-validation-and-integration.md). Read it when you need the details.

If any step fails, fix the issue before proceeding. Do not skip validation.

---

## Output Summary

When scaffolding is complete, output a summary table:

| Item               | Path                                                              | Status |
|--------------------|-------------------------------------------------------------------|--------|
| Component          | `{{FE_PATH_COMPONENTS}}/<ComponentName>/<ComponentName>.{{FE_EXT}}x`  | created |
| Types              | `{{FE_PATH_COMPONENTS}}/<ComponentName>/<ComponentName>.types.{{FE_EXT}}` | created |
| Styles             | `{{FE_PATH_COMPONENTS}}/<ComponentName>/<ComponentName>.styles.{{FE_EXT}}` | created |
| Tests              | `{{FE_PATH_COMPONENTS}}/<ComponentName>/<ComponentName>.test.{{FE_EXT}}x` | created |
| Stories            | `{{FE_PATH_COMPONENTS}}/<ComponentName>/<ComponentName>.stories.{{FE_EXT}}x` | created |
| Utils              | `{{FE_PATH_COMPONENTS}}/<ComponentName>/<ComponentName>.utils.{{FE_EXT}}` | created |
| Barrel export      | `{{FE_PATH_COMPONENTS}}/<ComponentName>/index.{{FE_EXT}}`    | created |
| Hook (if feature)  | `{{FE_PATH_HOOKS}}/use<ComponentName>.{{FE_EXT}}`            | created |
| Accessibility      | axe audit                                                         | passed |
| Lint               | `{{FE_LINT_COMMAND}}`                                             | passed |
| Tests              | `{{FE_TEST_COMMAND}}`                                             | passed |
| Build              | `{{FE_BUILD_COMMAND}}`                                            | passed |
