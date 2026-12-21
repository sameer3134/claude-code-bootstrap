# 6. Database Migration

_Reference example for the `03-6-database-migration` section. Loaded on demand from the main file._

```python
class SQLToNoSQLMigrator:
    def __init__(self, source_db, target_db):
        self.source = source_db
        self.target = target_db
        self.schema_mapping = {}
    
    def analyze_schema(self):
        """Analyze SQL schema for NoSQL conversion"""
        tables = self.get_sql_tables()
        
        for table in tables:
            # Get table structure
            columns = self.get_table_columns(table)
            relationships = self.get_table_relationships(table)
            
            # Design document structure
            doc_structure = self.design_document_structure(
                table, columns, relationships
            )
            
            self.schema_mapping[table] = doc_structure
        
        return self.schema_mapping
    
    def design_document_structure(self, table, columns, relationships):
        """Design NoSQL document structure from SQL table"""
        structure = {
            'collection': self.to_collection_name(table),
            'fields': {},
            'embedded': [],
            'references': []
        }
        
        # Map columns to fields
        for col in columns:
            structure['fields'][col['name']] = {
                'type': self.map_sql_type_to_nosql(col['type']),
                'required': not col['nullable'],
                'indexed': col.get('is_indexed', False)
            }
        
        # Handle relationships
        for rel in relationships:
            if rel['type'] == 'one-to-one' or self.should_embed(rel):
                structure['embedded'].append({
                    'field': rel['field'],
                    'collection': rel['related_table']
                })
            else:
                structure['references'].append({
                    'field': rel['field'],
                    'collection': rel['related_table'],
                    'type': rel['type']
                })
        
        return structure
    
    def generate_migration_script(self):
        """Generate migration script"""
        script = """
import asyncio
from datetime import datetime

class DatabaseMigrator:
    def __init__(self, sql_conn, nosql_conn):
        self.sql = sql_conn
        self.nosql = nosql_conn
        self.batch_size = 1000
        
    async def migrate(self):
        start_time = datetime.now()
        
        # Create indexes
        await self.create_indexes()
        
        # Migrate data
        for table, mapping in schema_mapping.items():
            await self.migrate_table(table, mapping)
        
        # Verify migration
        await self.verify_migration()
        
        elapsed = datetime.now() - start_time
        print(f"Migration completed in {elapsed}")
    
    async def migrate_table(self, table, mapping):
        print(f"Migrating {table}...")
        
        total_rows = await self.get_row_count(table)
        migrated = 0
        
        async for batch in self.read_in_batches(table):
            documents = []
            
            for row in batch:
                doc = self.transform_row_to_document(row, mapping)
                
                # Handle embedded documents
                for embed in mapping['embedded']:
                    related_data = await self.fetch_related(
                        row, embed['field'], embed['collection']
                    )
                    doc[embed['field']] = related_data
                
                documents.append(doc)
            
            # Bulk insert
            await self.nosql[mapping['collection']].insert_many(documents)
            
            migrated += len(batch)
            progress = (migrated / total_rows) * 100
            print(f"  Progress: {progress:.1f}% ({migrated}/{total_rows})")
    
    def transform_row_to_document(self, row, mapping):
        doc = {}
        
        for field, config in mapping['fields'].items():
            value = row.get(field)
            
            # Type conversion
            if value is not None:
                doc[field] = self.convert_value(value, config['type'])
            elif config['required']:
                doc[field] = self.get_default_value(config['type'])
        
        # Add metadata
        doc['_migrated_at'] = datetime.now()
        doc['_source_table'] = mapping['collection']
        
        return doc
"""
        return script
```
