# 6. Derived and Computed State

_Reference example for the `03-6-derived-and-computed-state` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_PATH_SRC}}/selectors/<domain>Selectors.ts

// Rules:
// 1. Selectors are pure functions of state — no side effects.
// 2. Compose small selectors into larger ones (bottom-up).
// 3. Memoize with createSelector (Reselect), derived atoms, or computed().
// 4. Parameterized selectors accept arguments via factory pattern.
//
// Example (Redux):
//   export const selectFilteredItems = createSelector(
//     [selectAllItems, selectActiveFilter],
//     (items, filter) => items.filter(matchesFilter(filter))
//   );
//
// Example (Jotai):
//   export const filteredItemsAtom = atom((get) => {
//     const items = get(allItemsAtom);
//     const filter = get(activeFilterAtom);
//     return items.filter(matchesFilter(filter));
//   });
```
