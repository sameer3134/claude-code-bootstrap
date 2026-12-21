# 7. Backend Testing Strategy

_Reference example for the `04-7-backend-testing-strategy` section. Loaded on demand from the main file._

```python
class BackendMigrationTester:
    def __init__(self, original_app, migrated_app):
        self.original = original_app
        self.migrated = migrated_app
        self.test_results = []
    
    def run_comparison_tests(self):
        """Run side-by-side comparison tests for backend systems"""
        test_suites = [
            self.test_data_integrity,
            self.test_api_compatibility,
            self.test_performance
        ]
        
        for suite in test_suites:
            results = suite()
            self.test_results.extend(results)
        
        return self.generate_report()
    
    def test_data_integrity(self):
        """Verify data was migrated correctly"""
        results = []
        
        test_cases = self.generate_test_cases()
        
        for test in test_cases:
            original_result = self.execute_on_original(test)
            migrated_result = self.execute_on_migrated(test)
            
            comparison = self.compare_results(
                original_result, 
                migrated_result
            )
            
            results.append({
                'test': test['name'],
                'status': 'PASS' if comparison['equivalent'] else 'FAIL',
                'details': comparison['details']
            })
        
        return results
    
    def test_api_compatibility(self):
        """Verify API contracts are preserved after migration"""
        results = []
        
        test_cases = self.generate_test_cases()
        
        for test in test_cases:
            original_result = self.execute_on_original(test)
            migrated_result = self.execute_on_migrated(test)
            
            comparison = self.compare_results(
                original_result,
                migrated_result
            )
            
            results.append({
                'test': test['name'],
                'status': 'PASS' if comparison['equivalent'] else 'FAIL',
                'details': comparison['details']
            })
        
        return results
    
    def test_performance(self):
        """Compare performance metrics for backend services"""
        metrics = ['response_time', 'throughput', 'cpu_usage', 'memory_usage']
        results = []
        
        for metric in metrics:
            original_perf = self.measure_performance(self.original, metric)
            migrated_perf = self.measure_performance(self.migrated, metric)
            
            regression = ((migrated_perf - original_perf) / original_perf) * 100
            
            results.append({
                'metric': metric,
                'original': original_perf,
                'migrated': migrated_perf,
                'regression': regression,
                'acceptable': abs(regression) <= 10  # 10% threshold
            })
        
        return results
```
