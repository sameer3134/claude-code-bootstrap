# 9. Migration Automation

_Reference example for the `04-9-migration-automation` section. Loaded on demand from the main file._

```python
def create_migration_cli():
    """Generate CLI tool for migration"""
    return '''
#!/usr/bin/env python3
import click
import json
from pathlib import Path

@click.group()
def cli():
    """Code Migration Tool"""
    pass

@cli.command()
@click.option('--source', required=True, help='Source directory')
@click.option('--target', required=True, help='Target technology')
@click.option('--output', default='migration-plan.json', help='Output file')
def analyze(source, target, output):
    """Analyze codebase for migration"""
    analyzer = MigrationAnalyzer(source, target)
    analysis = analyzer.analyze_migration()
    
    with open(output, 'w') as f:
        json.dump(analysis, f, indent=2)
    
    click.echo(f"Analysis complete. Results saved to {output}")

@cli.command()
@click.option('--plan', required=True, help='Migration plan file')
@click.option('--phase', help='Specific phase to execute')
@click.option('--dry-run', is_flag=True, help='Simulate migration')
def migrate(plan, phase, dry_run):
    """Execute migration based on plan"""
    with open(plan) as f:
        migration_plan = json.load(f)
    
    migrator = CodeMigrator(migration_plan)
    
    if dry_run:
        click.echo("Running migration in dry-run mode...")
        results = migrator.dry_run(phase)
    else:
        click.echo("Executing migration...")
        results = migrator.execute(phase)
    
    # Display results
    for result in results:
        status = "✓" if result['success'] else "✗"
        click.echo(f"{status} {result['task']}: {result['message']}")

@cli.command()
@click.option('--original', required=True, help='Original codebase')
@click.option('--migrated', required=True, help='Migrated codebase')
def test(original, migrated):
    """Test migration results"""
    tester = MigrationTester(original, migrated)
    results = tester.run_comparison_tests()
    
    # Display test results
    passed = sum(1 for r in results if r['status'] == 'PASS')
    total = len(results)
    
    click.echo(f"\\nTest Results: {passed}/{total} passed")
    
    for result in results:
        if result['status'] == 'FAIL':
            click.echo(f"\\n❌ {result['test']}")
            click.echo(f"   {result['details']}")

if __name__ == '__main__':
    cli()
'''
```
