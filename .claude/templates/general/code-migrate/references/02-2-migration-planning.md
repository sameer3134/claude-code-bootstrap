# 2. Migration Planning

_Reference example for the `02-2-migration-planning` section. Loaded on demand from the main file._

```python
class MigrationPlanner:
    def create_migration_plan(self, analysis):
        """
        Create comprehensive migration plan
        """
        plan = {
            'phases': self._define_phases(analysis),
            'timeline': self._estimate_timeline(analysis),
            'resources': self._calculate_resources(analysis),
            'milestones': self._define_milestones(analysis),
            'success_criteria': self._define_success_criteria()
        }
        
        return self._format_plan(plan)
    
    def _define_phases(self, analysis):
        """Define migration phases"""
        complexity = analysis['complexity']['overall']
        
        if complexity < 3:
            # Simple migration
            return [
                {
                    'name': 'Preparation',
                    'duration': '1 week',
                    'tasks': [
                        'Setup new project structure',
                        'Install dependencies',
                        'Configure build tools',
                        'Setup testing framework'
                    ]
                },
                {
                    'name': 'Core Migration',
                    'duration': '2-3 weeks',
                    'tasks': [
                        'Migrate utility functions',
                        'Port components/modules',
                        'Update data models',
                        'Migrate business logic'
                    ]
                },
                {
                    'name': 'Testing & Refinement',
                    'duration': '1 week',
                    'tasks': [
                        'Unit testing',
                        'Integration testing',
                        'Performance testing',
                        'Bug fixes'
                    ]
                }
            ]
        else:
            # Complex migration
            return [
                {
                    'name': 'Phase 0: Foundation',
                    'duration': '2 weeks',
                    'tasks': [
                        'Architecture design',
                        'Proof of concept',
                        'Tool selection',
                        'Team training'
                    ]
                },
                {
                    'name': 'Phase 1: Infrastructure',
                    'duration': '3 weeks',
                    'tasks': [
                        'Setup build pipeline',
                        'Configure development environment',
                        'Implement core abstractions',
                        'Setup automated testing'
                    ]
                },
                {
                    'name': 'Phase 2: Incremental Migration',
                    'duration': '6-8 weeks',
                    'tasks': [
                        'Migrate shared utilities',
                        'Port feature modules',
                        'Implement adapters/bridges',
                        'Maintain dual runtime'
                    ]
                },
                {
                    'name': 'Phase 3: Cutover',
                    'duration': '2 weeks',
                    'tasks': [
                        'Complete remaining migrations',
                        'Remove legacy code',
                        'Performance optimization',
                        'Final testing'
                    ]
                }
            ]
    
    def _format_plan(self, plan):
        """Format migration plan as markdown"""
        output = "# Migration Plan\n\n"
        
        # Executive Summary
        output += "## Executive Summary\n\n"
        output += f"- **Total Duration**: {plan['timeline']['total']}\n"
        output += f"- **Team Size**: {plan['resources']['team_size']}\n"
        output += f"- **Risk Level**: {plan['timeline']['risk_buffer']}\n\n"
        
        # Phases
        output += "## Migration Phases\n\n"
        for i, phase in enumerate(plan['phases']):
            output += f"### {phase['name']}\n"
            output += f"**Duration**: {phase['duration']}\n\n"
            output += "**Tasks**:\n"
            for task in phase['tasks']:
                output += f"- {task}\n"
            output += "\n"
        
        # Milestones
        output += "## Key Milestones\n\n"
        for milestone in plan['milestones']:
            output += f"- **{milestone['name']}**: {milestone['criteria']}\n"
        
        return output
```
