# 8. DevTools Setup and Debugging

_Reference example for the `04-8-devtools-setup-and-debugging` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_PATH_SRC}}/store/devtools.ts

// Redux: Redux DevTools Extension — enabled in dev, stripped in production.
//   - Configure action sanitizer to redact sensitive payloads.
//   - Set maxAge to prevent memory leaks in long sessions.
//
// Zustand: devtools() middleware wrapping the store.
//
// Jotai: jotai-devtools provider — displays atom dependency graph.
//
// TanStack Query: ReactQueryDevtools component — shows cache entries and timing.
//
// MobX: mobx-devtools or spy() for action logging.

// Production guards:
// if (process.env.NODE_ENV === 'development') { enableDevTools(); }

// Custom logging middleware:
// Log action type + duration. Warn if reducer takes > 16ms (frame budget).
```
