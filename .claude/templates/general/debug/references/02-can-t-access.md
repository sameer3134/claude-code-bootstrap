# Can't Access?

_Reference example for the `02-can-t-access` section. Loaded on demand from the main file._

```

## Important Notes

- **Focus on manual testing scenarios** - This is for debugging during implementation
- **Always require problem description** - Can't debug without knowing what's wrong
- **Read files completely** - No limit/offset when reading context
- **Think like `commit` or `describe_pr`** - Understand git state and changes
- **Guide back to user** - Some issues (browser console, MCP internals) are outside reach
- **No file editing** - Pure investigation only

## Quick Reference

**Find Latest Logs**:
```bash
ls -t ~/.{{PROJECT_NAME}}/logs/daemon-*.log | head -1
ls -t ~/.{{PROJECT_NAME}}/logs/wui-*.log | head -1
```
