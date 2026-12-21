# 7. Mock Data Management

_Reference example for the `07-7-mock-data-management` section. Loaded on demand from the main file._

```python
class MockDataStore:
    def __init__(self):
        self.collections = {}
        self.indexes = {}
        
    def create_collection(self, name: str, schema: Dict = None):
        """Create a new data collection"""
        self.collections[name] = {
            'data': {},
            'schema': schema,
            'counter': 0
        }
        
        # Create default index on 'id'
        self.create_index(name, 'id')
    
    def insert(self, collection: str, data: Dict):
        """Insert data into collection"""
        collection_data = self.collections[collection]
        
        # Validate against schema if exists
        if collection_data['schema']:
            self._validate_data(data, collection_data['schema'])
        
        # Generate ID if not provided
        if 'id' not in data:
            collection_data['counter'] += 1
            data['id'] = str(collection_data['counter'])
        
        # Store data
        collection_data['data'][data['id']] = data
        
        # Update indexes
        self._update_indexes(collection, data)
        
        return data['id']
    
    def query(self, collection: str, filters: Dict = None):
        """Query collection with filters"""
        collection_data = self.collections[collection]['data']
        
        if not filters:
            return list(collection_data.values())
        
        # Use indexes if available
        if self._can_use_index(collection, filters):
            return self._query_with_index(collection, filters)
        
        # Full scan
        results = []
        for item in collection_data.values():
            if self._matches_filters(item, filters):
                results.append(item)
        
        return results
    
    def create_relationships(self):
        """Define relationships between collections"""
        return '''
class RelationshipManager:
    def __init__(self, data_store: MockDataStore):
        self.store = data_store
        self.relationships = {}
        
    def define_relationship(self, 
                          source_collection: str,
                          target_collection: str,
                          relationship_type: str,
                          foreign_key: str):
        """Define relationship between collections"""
        self.relationships[f"{source_collection}->{target_collection}"] = {
            'type': relationship_type,
            'source': source_collection,
            'target': target_collection,
            'foreign_key': foreign_key
        }
    
    def populate_related_data(self, entity: Dict, collection: str, depth: int = 1):
        """Populate related data for entity"""
        if depth <= 0:
            return entity
        
        # Find relationships for this collection
        for rel_key, rel in self.relationships.items():
            if rel['source'] == collection:
                # Get related data
                foreign_id = entity.get(rel['foreign_key'])
                if foreign_id:
                    related = self.store.get(rel['target'], foreign_id)
                    if related:
                        # Recursively populate
                        related = self.populate_related_data(
                            related, 
                            rel['target'], 
                            depth - 1
                        )
                        entity[rel['target']] = related
        
        return entity
    
    def cascade_operations(self, operation: str, collection: str, entity_id: str):
        """Handle cascade operations"""
        if operation == 'delete':
            # Find dependent relationships
            for rel in self.relationships.values():
                if rel['target'] == collection:
                    # Delete dependent entities
                    dependents = self.store.query(
                        rel['source'],
                        {rel['foreign_key']: entity_id}
                    )
                    for dep in dependents:
                        self.store.delete(rel['source'], dep['id'])
'''
```
