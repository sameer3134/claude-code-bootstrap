# Step 4: Styling — <ComponentName>.styles.{{FE_EXT}}

_Reference example for the `03-step-4-styling-componentname-styles-fe-e` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_STYLE_SYSTEM}} styles for <ComponentName>
// Tokens should reference the project's design system — never hardcode colors, spacing, or typography

export function use<ComponentName>Styles({ className }: { className?: string }) {
  // --- Base styles ---
  const root = /* {{FE_STYLE_SYSTEM}} root class or style object */ '';

  // --- Variant styles ---
  // Apply conditional styles based on props or state

  // --- Responsive breakpoints ---
  // Mobile-first: base styles are mobile, layer up from there

  // --- Motion / animation ---
  // Respect prefers-reduced-motion: wrap animations in a media query check

  return {
    root: [root, className].filter(Boolean).join(' '),
    // Export additional class names or style objects as needed
  };
}
```
