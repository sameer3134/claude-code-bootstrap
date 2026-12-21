# 2. Visual Explanation Generation

_Reference example for the `02-2-visual-explanation-generation` section. Loaded on demand from the main file._

```python
class VisualExplainer:
    def generate_flow_diagram(self, code_structure):
        """
        Generate Mermaid diagram showing code flow
        """
        diagram = "```mermaid\nflowchart TD\n"
        
        # Example: Function call flow
        if code_structure['type'] == 'function_flow':
            nodes = []
            edges = []
            
            for i, func in enumerate(code_structure['functions']):
                node_id = f"F{i}"
                nodes.append(f"    {node_id}[{func['name']}]")
                
                # Add function details
                if func.get('parameters'):
                    nodes.append(f"    {node_id}_params[/{', '.join(func['parameters'])}/]")
                    edges.append(f"    {node_id}_params --> {node_id}")
                
                # Add return value
                if func.get('returns'):
                    nodes.append(f"    {node_id}_return[{func['returns']}]")
                    edges.append(f"    {node_id} --> {node_id}_return")
                
                # Connect to called functions
                for called in func.get('calls', []):
                    called_id = f"F{code_structure['function_map'][called]}"
                    edges.append(f"    {node_id} --> {called_id}")
            
            diagram += "\n".join(nodes) + "\n"
            diagram += "\n".join(edges) + "\n"
            
        diagram += "```"
        return diagram
    
    def generate_class_diagram(self, classes):
        """
        Generate UML-style class diagram
        """
        diagram = "```mermaid\nclassDiagram\n"
        
        for cls in classes:
            # Class definition
            diagram += f"    class {cls['name']} {{\n"
            
            # Attributes
            for attr in cls.get('attributes', []):
                visibility = '+' if attr['public'] else '-'
                diagram += f"        {visibility}{attr['name']} : {attr['type']}\n"
            
            # Methods
            for method in cls.get('methods', []):
                visibility = '+' if method['public'] else '-'
                params = ', '.join(method.get('params', []))
                diagram += f"        {visibility}{method['name']}({params}) : {method['returns']}\n"
            
            diagram += "    }\n"
            
            # Relationships
            if cls.get('inherits'):
                diagram += f"    {cls['inherits']} <|-- {cls['name']}\n"
            
            for composition in cls.get('compositions', []):
                diagram += f"    {cls['name']} *-- {composition}\n"
            
        diagram += "```"
        return diagram
```
