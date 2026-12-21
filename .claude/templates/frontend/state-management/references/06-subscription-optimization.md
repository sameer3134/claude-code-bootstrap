# Subscription Optimization

_Reference example for the `06-subscription-optimization` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_PATH_SRC}}/store/subscriptions.ts

// Redux: useSelector with shallow equality check for object/array returns.
//   import { shallowEqual } from 'react-redux';
//   const data = useSelector(selectDerivedData, shallowEqual);

// Zustand: Use slice selectors to subscribe to minimal state.
//   const count = useStore((s) => s.items.length);  // re-renders only when length changes

// Jotai: Atoms are already granular. Split large atoms into focused ones.
//   Avoid derived atoms that depend on too many base atoms.

// MobX: observer() HOC auto-tracks access. Keep render methods lean.
```
