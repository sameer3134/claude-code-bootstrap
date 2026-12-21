# 8. Testing Framework Integration

_Reference example for the `08-8-testing-framework-integration` section. Loaded on demand from the main file._

```python
class TestingFrameworkIntegration:
    def create_jest_integration(self):
        """{{BE_TEST_FRAMEWORK}} testing integration"""
        return '''
// jest.mock.config.js
import { MockServer } from './mockServer';

const mockServer = new MockServer();

beforeAll(async () => {
    await mockServer.start({ port: 3001 });
    
    // Load mock definitions
    await mockServer.loadMocks('./{{BE_PATH_MOCKS}}/*.json');
    
    // Set default scenario
    await mockServer.setScenario('test');
});

afterAll(async () => {
    await mockServer.stop();
});

beforeEach(async () => {
    // Reset mock state
    await mockServer.reset();
});

// Test helper functions
export const setupMock = async (stub) => {
    return await mockServer.addStub(stub);
};

export const verifyRequests = async (matcher) => {
    const requests = await mockServer.getRequests(matcher);
    return requests;
};

// Example test
describe('User API', () => {
    it('should fetch user details', async () => {
        // Setup mock
        await setupMock({
            method: 'GET',
            path: '/{{BE_PATH_API}}/users/123',
            response: {
                status: 200,
                body: { id: '123', name: 'Test User' }
            }
        });
        
        // Make request
        const response = await fetch('http://localhost:3001/{{BE_PATH_API}}/users/123');
        const user = await response.json();
        
        // Verify
        expect(user.name).toBe('Test User');
        
        // Verify mock was called
        const requests = await verifyRequests({ path: '/{{BE_PATH_API}}/users/123' });
        expect(requests).toHaveLength(1);
    });
});
'''
    
    def create_pytest_integration(self):
        """{{BE_TEST_FRAMEWORK}} integration"""
        return '''
# conftest.py
import {{BE_TEST_FRAMEWORK}}
from mock_server import MockServer
import asyncio

@{{BE_TEST_FRAMEWORK}}.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@{{BE_TEST_FRAMEWORK}}.fixture(scope="session")
async def mock_server(event_loop):
    server = MockServer()
    await server.start(port=3001)
    yield server
    await server.stop()

@{{BE_TEST_FRAMEWORK}}.fixture(autouse=True)
async def reset_mocks(mock_server):
    await mock_server.reset()
    yield
    # Verify no unexpected calls
    unmatched = await mock_server.get_unmatched_requests()
    assert len(unmatched) == 0, f"Unmatched requests: {unmatched}"

# Test utilities
class MockBuilder:
    def __init__(self, mock_server):
        self.server = mock_server
        self.stubs = []
    
    def when(self, method, path):
        self.current_stub = {
            'method': method,
            'path': path
        }
        return self
    
    def with_body(self, body):
        self.current_stub['body'] = body
        return self
    
    def then_return(self, status, body=None, headers=None):
        self.current_stub['response'] = {
            'status': status,
            'body': body,
            'headers': headers or {}
        }
        self.stubs.append(self.current_stub)
        return self
    
    async def setup(self):
        for stub in self.stubs:
            await self.server.add_stub(stub)

# Example test
@{{BE_TEST_FRAMEWORK}}.mark.asyncio
async def test_user_creation(mock_server):
    # Setup mocks
    mock = MockBuilder(mock_server)
    mock.when('POST', '/{{BE_PATH_API}}/users') \
        .with_body({'name': 'New User'}) \
        .then_return(201, {'id': '456', 'name': 'New User'})
    
    await mock.setup()
    
    # Test code here
    response = await create_user({'name': 'New User'})
    assert response['id'] == '456'
'''
```
