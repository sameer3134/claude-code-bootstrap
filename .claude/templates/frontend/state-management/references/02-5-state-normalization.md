# 5. State Normalization

_Reference example for the `02-5-state-normalization` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_PATH_UTILS}}/normalize.ts

// Flat entity map: Record<EntityId, Entity>
// Separate ID arrays for ordering: EntityId[]
// Lookup is O(1) by ID, list rendering uses the ID array.

// For {{FE_STATE_MANAGER}}, use:
// - RTK: createEntityAdapter (provides selectAll, selectById, etc.)
// - Manual: normalize on fetch, denormalize in selectors
// - normalizr library if entity relationships are deeply nested

// Example shape:
// {
//   entities: { [id: string]: DomainEntity },
//   ids: string[],
//   meta: { totalCount: number, cursor: string | null }
// }
```
