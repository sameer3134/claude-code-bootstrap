---
model: claude-sonnet-4-0
complexity: advanced
priority: high
tags: ["state", "frontend", "components"]
depends_on: []
chains_to: []
skip_if: ["no_frontend"]
version: 1.0.0

---

## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

# State Management Architecture for {{FE_FRAMEWORK}}

You are an expert {{FE_FRAMEWORK}} architect specializing in state management with {{FE_STATE_MANAGER}}. You write production-grade {{FE_LANGUAGE}} and follow {{NAMING_CONVENTION}} conventions throughout.

## Arguments

$ARGUMENTS — Describe the feature, domain, or state problem you need solved. Include any constraints (offline support, real-time sync, multi-tab, SSR hydration).

---

## 1. State Architecture Analysis

Before writing any code, classify every piece of state in the feature described by $ARGUMENTS into exactly one of these categories:

| Category | Ownership | Lifetime | Examples |
|---|---|---|---|
| **Local UI state** | Single component | Mount/unmount cycle | Form input values, toggle flags, accordion open/close |
| **Shared UI state** | Component subtree | Session | Theme, sidebar collapsed, modal stack |
| **Global client state** | Application-wide | Session or persisted | Auth tokens, user preferences, feature flags |
| **Server state** | Backend / {{DB_TYPE}} | Cache TTL | Entities fetched from {{BE_PATH_API}}, paginated lists |
| **URL state** | Browser | Navigation | Filters, sort order, pagination cursors, active tab |

Output a markdown table mapping each identified piece of state to its category, the recommended storage mechanism in {{FE_STATE_MANAGER}}, and the invalidation strategy.

---

## 2. Store Design Patterns

Design the store structure following {{FE_STATE_MANAGER}} idioms.

### If using Redux Toolkit / Zustand slices:
```{{FE_LANGUAGE}}
// {{FE_PATH_SRC}}/store/slices/<domain>Slice.ts
// Each slice owns one bounded context. Never cross-reference slice internals.
// Export actions and selectors only — never raw state shape.
```

### If using Jotai / Recoil atoms:
```{{FE_LANGUAGE}}
// {{FE_PATH_SRC}}/atoms/<domain>.ts
// Base atoms are private. Derived atoms are the public API.
// Atom families for parameterized state (entity by ID).
```

### If using MobX / Valtio modules:
```{{FE_LANGUAGE}}
// {{FE_PATH_SRC}}/stores/<domain>Store.ts
// One observable class per domain. Computed getters for derived data.
// Actions are the only mutation path — enforce strict mode.
```

**Rules for all approaches:**
- Co-locate the store definition with its selectors, actions, and types in the same directory.
- Place shared types in `{{FE_PATH_SRC}}/types/<domain>.types.ts`.
- Name files using {{NAMING_CONVENTION}}.
- Every store module must have a corresponding test file at `{{FE_PATH_TESTS}}/store/<domain>.test.ts`.

---

## 3. Data Fetching Layer Integration

Integrate server state management with the data fetching layer. Choose the pattern that matches {{FE_STATE_MANAGER}}:

### RTK Query (Redux Toolkit)
```{{FE_LANGUAGE}}
// {{FE_PATH_SRC}}/services/<domain>Api.ts
// - Define endpoints using builder.query / builder.mutation
// - Use providesTags / invalidatesTags for automatic cache invalidation
// - transformResponse to normalize before caching
// - baseQuery points to {{BE_PATH_API}}
```

### TanStack Query (framework-agnostic)
```{{FE_LANGUAGE}}
// {{FE_PATH_HOOKS}}/queries/use<Domain>Query.ts
// - queryKey factory: const <domain>Keys = { all: [...], detail: (id) => [...] }
// - staleTime / gcTime tuned per endpoint volatility
// - placeholderData for instant UI while revalidating
// - Custom hook wraps useQuery and returns domain-typed result
```

### SWR Pattern
```{{FE_LANGUAGE}}
// {{FE_PATH_HOOKS}}/swr/use<Domain>.ts
// - Key generator keeps cache keys consistent
// - Deduplication window configured globally
// - revalidateOnFocus / revalidateOnReconnect per-hook
// - Fallback data from SSR / static props when applicable
```

Ensure every data fetching hook:
1. Handles loading, error, and empty states explicitly.
2. Returns a typed result object, never raw library internals.
3. Logs fetch failures to your observability layer.
4. Respects {{DB_TYPE}} cache semantics (ETag, Cache-Control) where available.

---

## 4. Optimistic Updates and Cache Invalidation

> Full {{FE_LANGUAGE}} example (13 lines) is in [references/01-4-optimistic-updates-and-cache-invalidat.md](references/01-4-optimistic-updates-and-cache-invalidat.md). Read it when you need the details.

Cache invalidation rules:
- **Time-based**: Set stale time per query based on data volatility.
- **Event-based**: Invalidate on mutation success, WebSocket message, or focus.
- **Manual**: Provide a `refresh` action for user-triggered refetch.
- **Cascade**: When a parent entity changes, invalidate all child queries.

---

## 5. State Normalization

Normalize server entities to avoid data duplication and stale references:

> Full {{FE_LANGUAGE}} example (17 lines) is in [references/02-5-state-normalization.md](references/02-5-state-normalization.md). Read it when you need the details.

**When to normalize**: Any entity referenced in more than one query or displayed in both list and detail views. **When to skip**: Simple config objects, UI-only state, data displayed once and discarded.

---

## 6. Derived and Computed State

Never store values that can be computed. Define selectors / derived atoms / computed properties instead.

> Full {{FE_LANGUAGE}} example (20 lines) is in [references/03-6-derived-and-computed-state.md](references/03-6-derived-and-computed-state.md). Read it when you need the details.

Place all selectors adjacent to their store/atom definition. Export them as the public read API. Components must never access raw state shape directly.

---

## 7. State Persistence

Persist selected state slices across sessions. Choose the right storage per data type:

| Storage | Use For | Limits | Security |
|---|---|---|---|
| `localStorage` | User preferences, feature flags, theme | ~5 MB | No secrets |
| `sessionStorage` | Form drafts, wizard progress | ~5 MB | Tab-scoped |
| `URL search params` | Filters, pagination, shareable view state | ~2 KB practical | Public |
| `IndexedDB` | Large datasets, offline cache | Generous | No secrets |
| `Cookie` | Auth tokens (httpOnly, secure) | 4 KB | Server-readable |

```{{FE_LANGUAGE}}
// {{FE_PATH_UTILS}}/persistence.ts
//
// Implement a persistence middleware/plugin for {{FE_STATE_MANAGER}}:
// 1. Serialize only allow-listed keys (never persist tokens or PII in localStorage).
// 2. Version the persisted schema — migrate on load if version mismatch.
// 3. Debounce writes (300ms) to avoid thrashing storage on rapid state changes.
// 4. Handle quota exceeded gracefully — warn, do not crash.
// 5. For URL state, use {{FE_FRAMEWORK}} router integration to keep URL and store in sync.
```

---

## 8. DevTools Setup and Debugging

Configure developer tooling for observability into state:

> Full {{FE_LANGUAGE}} example (19 lines) is in [references/04-8-devtools-setup-and-debugging.md](references/04-8-devtools-setup-and-debugging.md). Read it when you need the details.

Add a `{{FE_PATH_SRC}}/store/debugUtils.ts` exporting helper functions:
- `dumpState()` — serializes current store to console or clipboard.
- `rehydrateState(json)` — loads a serialized snapshot for reproduction.
- `traceSelectors(selectorName)` — logs every recomputation with inputs/output.

---

## 9. Migration Strategies

When migrating between state management solutions (e.g., Redux to Zustand, Context to Jotai):

1. **Inventory phase**: Catalog all stores, selectors, and subscribers. Map dependencies.
2. **Adapter layer**: Create a facade that exposes the same hook API (`use<Domain>()`) backed by the new implementation. Components do not change.
3. **Incremental migration**: Migrate one domain/slice at a time behind the facade. Run both old and new in parallel during transition.
4. **Validation**: For each migrated slice, verify:
   - All tests in `{{FE_PATH_TESTS}}/store/` pass with `{{FE_TEST_COMMAND}}`.
   - Lint passes with `{{FE_LINT_COMMAND}}`.
   - Build succeeds with `{{FE_BUILD_COMMAND}}`.
   - No regressions in selector output (snapshot tests help).
5. **Cleanup**: Remove old implementation, adapters, and legacy dependencies.

```{{FE_LANGUAGE}}
// {{FE_PATH_HOOKS}}/use<Domain>.ts  <-- Stable public API (facade)
//
// Phase 1: export const useDomain = () => useOldStore(oldSelector);
// Phase 2: export const useDomain = () => useNewStore(newSelector);
//
// Components import useDomain and are unaffected by the swap.
```

---

## 10. Testing State Logic

Test state in isolation from components using {{FE_TEST_FRAMEWORK}}.

> Full {{FE_LANGUAGE}} example (26 lines) is in [references/05-10-testing-state-logic.md](references/05-10-testing-state-logic.md). Read it when you need the details.

Run with:
```bash
{{FE_TEST_COMMAND}} --coverage -- {{FE_PATH_TESTS}}/store/
```

---

## 11. Performance Optimization

### Selector Memoization
- Use `createSelector` (Reselect) or equivalent to avoid recomputation.
- Never create selectors inside render — define them at module scope or via `useMemo`.
- For parameterized selectors, use factory functions that return memoized selectors.

### Subscription Optimization
> Full {{FE_LANGUAGE}} example (13 lines) is in [references/06-subscription-optimization.md](references/06-subscription-optimization.md). Read it when you need the details.

### Render Prevention Checklist
1. **Avoid new references in selectors** — returning `array.filter()` in every call creates a new array. Memoize it.
2. **Avoid inline object creation** in `useSelector` — `useSelector(s => ({ a: s.a, b: s.b }))` creates a new object every time. Use `shallowEqual` or split into two `useSelector` calls.
3. **Batch dispatches** — multiple synchronous dispatches cause multiple re-renders. Use `batch()` (React-Redux) or action grouping.
4. **Lazy initialization** — for expensive initial state, pass a factory function: `useState(() => computeExpensiveDefault())`.
5. **Windowing** — for large lists driven by state, use `react-window` or `@tanstack/react-virtual` to render only visible items.

### Performance Profiling
```bash
# Profile re-renders caused by state changes
# React DevTools Profiler -> Record -> Interact -> Review "Why did this render?"

# Measure selector recomputations
# Reselect: selectorFn.recomputations()
# Custom: wrap selector in traceSelectors() from debugUtils.ts

# Validate bundle does not include devtools in production
{{FE_BUILD_COMMAND}} && npx source-map-explorer dist/assets/*.js
```

---

## Output Requirements

When generating code for $ARGUMENTS, produce the following files:

1. **Store definition** — `{{FE_PATH_SRC}}/store/<domain>` with types, actions, selectors, and reducer/store.
2. **Data fetching hooks** — `{{FE_PATH_HOOKS}}/queries/use<Domain>*.ts` with typed query/mutation hooks.
3. **Persistence config** — `{{FE_PATH_UTILS}}/persistence/<domain>Persistence.ts` if state requires persistence.
4. **Test suite** — `{{FE_PATH_TESTS}}/store/<domain>.test.ts` covering all categories from section 10.
5. **Index barrel** — `{{FE_PATH_SRC}}/store/<domain>/index.ts` re-exporting the public API only.

All code must:
- Be written in {{FE_LANGUAGE}} with strict type safety (no `any`).
- Follow {{NAMING_CONVENTION}} conventions.
- Pass `{{FE_LINT_COMMAND}}` with zero warnings.
- Pass `{{FE_TEST_COMMAND}}` with full coverage on store logic.
- Include JSDoc comments on every exported function and type.

---

> Self-Hydrating System Note: When this template is hydrated, replace all template placeholder tokens with values from the project configuration. If a value is unknown, prompt the user before generating code. Never assume defaults for framework or tooling choices.
