# Real-world Example:

_Reference example for the `11-real-world-example` section. Loaded on demand from the main file._

```python
# Newsletter subscription system
class Newsletter:
    def __init__(self):
        self._subscribers = []
        self._latest_article = None
    
    def subscribe(self, subscriber):
        self._subscribers.append(subscriber)
    
    def unsubscribe(self, subscriber):
        self._subscribers.remove(subscriber)
    
    def publish_article(self, article):
        self._latest_article = article
        self._notify_subscribers()
    
    def _notify_subscribers(self):
        for subscriber in self._subscribers:
            subscriber.update(self._latest_article)

class EmailSubscriber:
    def __init__(self, email):
        self.email = email
    
    def update(self, article):
        print(f"Sending email to {self.email}: New article - {article}")
```
