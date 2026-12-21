# ⚠️ Global Variable Usage

_Reference example for the `13-global-variable-usage` section. Loaded on demand from the main file._

```python
# Bad
count = 0
def increment():
    global count
    count += 1

# Good
class Counter:
    def __init__(self):
        self.count = 0
    
    def increment(self):
        self.count += 1
        return self.count
```
