# For feature and page components — create a dedicated hook:

_Reference example for the `04-for-feature-and-page-components-create-a` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_PATH_HOOKS}}/use<ComponentName>.{{FE_EXT}}
// Encapsulates all {{FE_STATE_MANAGER}} interactions for <ComponentName>

export function use<ComponentName>() {
  // --- Read from store ---
  // const state = {{FE_STATE_MANAGER_READ_HOOK}};

  // --- Derived / computed values ---
  // const computed = useMemo(() => transform(state), [state]);

  // --- Actions / mutations ---
  // const dispatch = {{FE_STATE_MANAGER_DISPATCH_HOOK}};
  // const handleAction = useCallback(() => dispatch(action()), [dispatch]);

  // --- Side effects ---
  // useEffect(() => { /* fetch, subscribe, etc. */ }, []);

  return {
    // Expose a clean, minimal API surface
    // data, status, error, handleAction
  };
}
```
