# 3. Debt Metrics Dashboard

_Reference example for the `01-3-debt-metrics-dashboard` section. Loaded on demand from the main file._

```yaml
Metrics:
  cyclomatic_complexity:
    current: 15.2
    target: 10.0
    files_above_threshold: 45
    
  code_duplication:
    percentage: 23%
    target: 5%
    duplication_hotspots:
      - {{PATH_SRC}}/validation: 850 lines
      - {{BE_PATH_API}}/handlers: 620 lines
      
  test_coverage:
    unit: 45%
    integration: 12%
    e2e: 5%
    target: 80% / 60% / 30%
    
  dependency_health:
    outdated_major: 12
    outdated_minor: 34
    security_vulnerabilities: 7
    deprecated_apis: 15
```
