# 8. Rollback Planning

_Reference example for the `03-8-rollback-planning` section. Loaded on demand from the main file._

```python
class RollbackManager:
    def create_rollback_plan(self, migration_type):
        """Create comprehensive rollback plan"""
        plan = {
            'triggers': self.define_rollback_triggers(),
            'procedures': self.define_rollback_procedures(migration_type),
            'verification': self.define_verification_steps(),
            'communication': self.define_communication_plan()
        }
        
        return self.format_rollback_plan(plan)
    
    def define_rollback_triggers(self):
        """Define conditions that trigger rollback"""
        return [
            {
                'condition': 'Critical functionality broken',
                'threshold': 'Any P0 feature non-functional',
                'detection': 'Automated monitoring + user reports'
            },
            {
                'condition': 'Performance degradation',
                'threshold': '>50% increase in response time',
                'detection': 'APM metrics'
            },
            {
                'condition': 'Data corruption',
                'threshold': 'Any data integrity issues',
                'detection': 'Data validation checks'
            },
            {
                'condition': 'High error rate',
                'threshold': '>5% error rate increase',
                'detection': 'Error tracking system'
            }
        ]
    
    def define_rollback_procedures(self, migration_type):
        """Define step-by-step rollback procedures"""
        if migration_type == 'blue_green':
            return self._blue_green_rollback()
        elif migration_type == 'canary':
            return self._canary_rollback()
        elif migration_type == 'feature_flag':
            return self._feature_flag_rollback()
        else:
            return self._standard_rollback()
    
    def _blue_green_rollback(self):
        return [
            "1. Verify green environment is problematic",
            "2. Update load balancer to route 100% to blue",
            "3. Monitor blue environment stability",
            "4. Notify stakeholders of rollback",
            "5. Begin root cause analysis",
            "6. Keep green environment for debugging"
        ]
```
