# 10. Progress Monitoring

_Reference example for the `05-10-progress-monitoring` section. Loaded on demand from the main file._

```python
class MigrationMonitor:
    def __init__(self, migration_id):
        self.migration_id = migration_id
        self.metrics = defaultdict(list)
        self.checkpoints = []
    
    def create_dashboard(self):
        """Create migration monitoring dashboard"""
        return f"""
<!DOCTYPE html>
<html>
<head>
    <title>Migration Dashboard - {self.migration_id}</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        .metric-card {{
            background: #f5f5f5;
            padding: 20px;
            margin: 10px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }}
        .progress-bar {{
            width: 100%;
            height: 30px;
            background: #e0e0e0;
            border-radius: 15px;
            overflow: hidden;
        }}
        .progress-fill {{
            height: 100%;
            background: #4CAF50;
            transition: width 0.5s;
        }}
    </style>
</head>
<body>
    <h1>Migration Progress Dashboard</h1>
    
    <div class="metric-card">
        <h2>Overall Progress</h2>
        <div class="progress-bar">
            <div class="progress-fill" style="width: {self.calculate_progress()}%"></div>
        </div>
        <p>{self.calculate_progress()}% Complete</p>
    </div>
    
    <div class="metric-card">
        <h2>Phase Status</h2>
        <canvas id="phaseChart"></canvas>
    </div>
    
    <div class="metric-card">
        <h2>Migration Metrics</h2>
        <canvas id="metricsChart"></canvas>
    </div>
    
    <div class="metric-card">
        <h2>Recent Activities</h2>
        <ul id="activities">
            {self.format_recent_activities()}
        </ul>
    </div>
    
    <script>
        // Update dashboard every 30 seconds
        setInterval(() => location.reload(), 30000);
        
        // Phase chart
        new Chart(document.getElementById('phaseChart'), {{
            type: 'doughnut',
            data: {self.get_phase_chart_data()}
        }});
        
        // Metrics chart
        new Chart(document.getElementById('metricsChart'), {{
            type: 'line',
            data: {self.get_metrics_chart_data()}
        }});
    </script>
</body>
</html>
"""
```
