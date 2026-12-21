# 10. Testing State Logic

_Reference example for the `05-10-testing-state-logic` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_PATH_TESTS}}/store/<domain>.test.ts

// A. Unit tests for reducers / store actions:
//    - Given initial state + action, assert next state.
//    - Cover edge cases: empty collections, duplicate IDs, missing fields.
//    - Test action creators produce correct payloads.

// B. Selector tests:
//    - Given a known state shape, assert selector output.
//    - Verify memoization: call twice with same input, expect === reference equality.
//    - Test parameterized selectors with multiple arguments.

// C. Async / data fetching tests:
//    - Mock {{BE_PATH_API}} responses (MSW or manual mocks).
//    - Assert loading -> success state transitions.
//    - Assert loading -> error state transitions.
//    - Verify cache key structure and invalidation triggers.

// D. Optimistic update tests:
//    - Simulate mutation success: assert final cache matches server response.
//    - Simulate mutation failure: assert rollback to pre-mutation snapshot.

// E. Integration tests (state + component):
//    - Render component with test store provider.
//    - Interact via user events, assert UI reflects state changes.
//    - Use {{FE_TEST_FRAMEWORK}} utilities for async assertions (waitFor, findBy).
```
