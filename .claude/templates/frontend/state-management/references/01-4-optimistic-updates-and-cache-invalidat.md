# 4. Optimistic Updates and Cache Invalidation

_Reference example for the `01-4-optimistic-updates-and-cache-invalidat` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// Pattern: Optimistic mutation with rollback
//
// 1. Snapshot current cache state
// 2. Apply optimistic update to cache immediately
// 3. Fire mutation to {{BE_PATH_API}}
// 4. On success: reconcile server response with cache (server wins)
// 5. On failure: rollback to snapshot, surface error to UI
//
// For {{FE_STATE_MANAGER}}, implement this as:
// - RTK Query: onQueryStarted + dispatch(api.util.updateQueryData(...))
// - TanStack Query: onMutate + queryClient.setQueryData / cancelQueries
// - SWR: optimisticData option + rollbackOnError
// - Zustand/Jotai: wrap set() in try/catch with previous-value capture
```
