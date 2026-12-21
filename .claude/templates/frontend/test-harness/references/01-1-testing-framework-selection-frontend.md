# 1. Testing Framework Selection (Frontend)

_Reference example for the `01-1-testing-framework-selection-frontend` section. Loaded on demand from the main file._

```python
def select_testing_framework(tech_stack, project_type):
    """Select optimal testing frameworks based on frontend technology"""
    
    frameworks = {
        'javascript': {
            'unit_testing': 'jest, vitest',
            'mocking': 'jest, sinon',
            'property_testing': 'fast-check',
            'load_testing': 'artillery, k6',
            'contract_testing': 'pact-js',
            'security_testing': 'npm audit, snyk',
            'api_testing': 'supertest, axios',
            'e2e_testing': 'playwright, cypress'
        }
    }
    
    return frameworks.get(tech_stack, frameworks['javascript'])
```
