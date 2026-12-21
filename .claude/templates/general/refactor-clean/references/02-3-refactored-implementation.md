# 3. Refactored Implementation

_Reference example for the `02-3-refactored-implementation` section. Loaded on demand from the main file._

```python
def calculate_discount(order: Order, customer: Customer) -> Decimal:
    """
    Calculate the total discount for an order based on customer tier and order value.
    
    Args:
        order: The order to calculate discount for
        customer: The customer making the order
        
    Returns:
        The discount amount as a Decimal
        
    Raises:
        ValueError: If order total is negative
    """
```
