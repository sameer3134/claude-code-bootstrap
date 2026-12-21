# 4. Language Migrations

_Reference example for the `01-4-language-migrations` section. Loaded on demand from the main file._

```python
class Python2to3Migrator:
    def __init__(self):
        self.transformations = {
            'print_statement': self.transform_print,
            'unicode_literals': self.transform_unicode,
            'division': self.transform_division,
            'imports': self.transform_imports,
            'iterators': self.transform_iterators,
            'exceptions': self.transform_exceptions
        }
    
    def migrate_file(self, file_path):
        """Migrate single Python file from 2 to 3"""
        with open(file_path, 'r') as f:
            content = f.read()
        
        # Parse AST
        try:
            tree = ast.parse(content)
        except SyntaxError:
            # Try with 2to3 lib for syntax conversion first
            content = self._basic_syntax_conversion(content)
            tree = ast.parse(content)
        
        # Apply transformations
        transformer = Python3Transformer()
        new_tree = transformer.visit(tree)
        
        # Generate new code
        return astor.to_source(new_tree)
    
    def transform_print(self, content):
        """Transform print statements to functions"""
        # Simple regex for basic cases
        content = re.sub(
            r'print\s+([^(].*?)$',
            r'print(\1)',
            content,
            flags=re.MULTILINE
        )
        
        # Handle print with >>
        content = re.sub(
            r'print\s*>>\s*(\w+),\s*(.+?)$',
            r'print(\2, file=\1)',
            content,
            flags=re.MULTILINE
        )
        
        return content
    
    def transform_unicode(self, content):
        """Handle unicode literals"""
        # Remove u prefix from strings
        content = re.sub(r'u"([^"]*)"', r'"\1"', content)
        content = re.sub(r"u'([^']*)'", r"'\1'", content)
        
        # Convert unicode() to str()
        content = re.sub(r'\bunicode\(', 'str(', content)
        
        return content
    
    def transform_iterators(self, content):
        """Transform iterator methods"""
        replacements = {
            '.iteritems()': '.items()',
            '.iterkeys()': '.keys()',
            '.itervalues()': '.values()',
            'xrange': 'range',
            '.has_key(': ' in '
        }
        
        for old, new in replacements.items():
            content = content.replace(old, new)
        
        return content

class Python3Transformer(ast.NodeTransformer):
    """AST transformer for Python 3 migration"""
    
    def visit_Raise(self, node):
        """Transform raise statements"""
        if node.exc and node.cause:
            # raise Exception, args -> raise Exception(args)
            if isinstance(node.cause, ast.Str):
                node.exc = ast.Call(
                    func=node.exc,
                    args=[node.cause],
                    keywords=[]
                )
                node.cause = None
        
        return node
    
    def visit_ExceptHandler(self, node):
        """Transform except clauses"""
        if node.type and node.name:
            # except Exception, e -> except Exception as e
            if isinstance(node.name, ast.Name):
                node.name = node.name.id
        
        return node
```
