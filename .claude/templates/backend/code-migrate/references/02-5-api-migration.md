# 5. API Migration

_Reference example for the `02-5-api-migration` section. Loaded on demand from the main file._

```javascript
class RESTToGraphQLMigrator {
    constructor(restEndpoints) {
        this.endpoints = restEndpoints;
        this.schema = {
            types: {},
            queries: {},
            mutations: {}
        };
    }
    
    generateGraphQLSchema() {
        // Analyze REST endpoints
        this.analyzeEndpoints();
        
        // Generate type definitions
        const typeDefs = this.generateTypeDefs();
        
        // Generate resolvers
        const resolvers = this.generateResolvers();
        
        return { typeDefs, resolvers };
    }
    
    analyzeEndpoints() {
        for (const endpoint of this.endpoints) {
            const { method, path, response, params } = endpoint;
            
            // Extract resource type
            const resourceType = this.extractResourceType(path);
            
            // Build GraphQL type
            if (!this.schema.types[resourceType]) {
                this.schema.types[resourceType] = this.buildType(response);
            }
            
            // Map to GraphQL operations
            if (method === 'GET') {
                this.addQuery(resourceType, path, params);
            } else if (['POST', 'PUT', 'PATCH'].includes(method)) {
                this.addMutation(resourceType, path, params, method);
            }
        }
    }
    
    generateTypeDefs() {
        let schema = 'type Query {\n';
        
        // Add queries
        for (const [name, query] of Object.entries(this.schema.queries)) {
            schema += `  ${name}${this.generateArgs(query.args)}: ${query.returnType}\n`;
        }
        
        schema += '}\n\ntype Mutation {\n';
        
        // Add mutations
        for (const [name, mutation] of Object.entries(this.schema.mutations)) {
            schema += `  ${name}${this.generateArgs(mutation.args)}: ${mutation.returnType}\n`;
        }
        
        schema += '}\n\n';
        
        // Add types
        for (const [typeName, fields] of Object.entries(this.schema.types)) {
            schema += `type ${typeName} {\n`;
            for (const [fieldName, fieldType] of Object.entries(fields)) {
                schema += `  ${fieldName}: ${fieldType}\n`;
            }
            schema += '}\n\n';
        }
        
        return schema;
    }
    
    generateResolvers() {
        const resolvers = {
            Query: {},
            Mutation: {}
        };
        
        // Generate query resolvers
        for (const [name, query] of Object.entries(this.schema.queries)) {
            resolvers.Query[name] = async (parent, args, context) => {
                // Transform GraphQL args to REST params
                const restParams = this.transformArgs(args, query.paramMapping);
                
                // Call REST endpoint
                const response = await fetch(
                    this.buildUrl(query.endpoint, restParams),
                    { method: 'GET' }
                );
                
                return response.json();
            };
        }
        
        // Generate mutation resolvers
        for (const [name, mutation] of Object.entries(this.schema.mutations)) {
            resolvers.Mutation[name] = async (parent, args, context) => {
                const { input } = args;
                
                const response = await fetch(
                    mutation.endpoint,
                    {
                        method: mutation.method,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(input)
                    }
                );
                
                return response.json();
            };
        }
        
        return resolvers;
    }
}
```
