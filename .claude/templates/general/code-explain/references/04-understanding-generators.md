# Understanding Generators

_Reference example for the `04-understanding-generators` section. Loaded on demand from the main file._

```

### 4. Algorithm Visualization

Visualize algorithm execution:

**Algorithm Step Visualization**
```python
class AlgorithmVisualizer:
    def visualize_sorting_algorithm(self, algorithm_name, array):
        """
        Create step-by-step visualization of sorting algorithm
        """
        steps = []
        
        if algorithm_name == 'bubble_sort':
            steps.append("""
## Bubble Sort Visualization

**Initial Array**: [5, 2, 8, 1, 9]

### How Bubble Sort Works:
1. Compare adjacent elements
2. Swap if they're in wrong order
3. Repeat until no swaps needed

### Step-by-Step Execution:
""")
            
            # Simulate bubble sort with visualization
            arr = array.copy()
            n = len(arr)
            
            for i in range(n):
                swapped = False
                step_viz = f"\n**Pass {i+1}**:\n"
                
                for j in range(0, n-i-1):
                    # Show comparison
                    step_viz += f"Compare [{arr[j]}] and [{arr[j+1]}]: "
                    
                    if arr[j] > arr[j+1]:
                        arr[j], arr[j+1] = arr[j+1], arr[j]
                        step_viz += f"Swap → {arr}\n"
                        swapped = True
                    else:
                        step_viz += "No swap needed\n"
                
                steps.append(step_viz)
                
                if not swapped:
                    steps.append(f"\n✅ Array is sorted: {arr}")
                    break
        
        return '\n'.join(steps)
    
    def visualize_recursion(self, func_name, example_input):
        """
        Visualize recursive function calls
        """
        viz = f"""
## Recursion Visualization: {func_name}

### Call Stack Visualization:
```
