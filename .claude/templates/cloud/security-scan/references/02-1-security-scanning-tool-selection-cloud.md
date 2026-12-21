# 1. Security Scanning Tool Selection (Cloud & Infrastructure)

_Reference example for the `02-1-security-scanning-tool-selection-cloud` section. Loaded on demand from the main file._

```python
import subprocess
import json
from typing import Dict, List, Any

def scan_container_vulnerabilities(image_name: str) -> Dict[str, Any]:
    """
    Comprehensive container vulnerability scanning using multiple tools
    """
    results = {
        'image': image_name,
        'scan_results': {},
        'vulnerabilities': [],
        'sbom': {},
        'compliance_checks': {}
    }
    
    # Trivy scan
    try:
        trivy_result = subprocess.run([
            'trivy', 'image', '--format', 'json',
            '--security-checks', 'vuln,config,secret',
            image_name
        ], capture_output=True, text=True, timeout=300)
        
        if trivy_result.stdout:
            trivy_data = json.loads(trivy_result.stdout)
            results['scan_results']['trivy'] = trivy_data
            
            for result in trivy_data.get('Results', []):
                for vuln in result.get('Vulnerabilities', []):
                    results['vulnerabilities'].append({
                        'package': vuln.get('PkgName', ''),
                        'version': vuln.get('InstalledVersion', ''),
                        'vulnerability_id': vuln.get('VulnerabilityID', ''),
                        'severity': vuln.get('Severity', 'UNKNOWN'),
                        'title': vuln.get('Title', ''),
                        'description': vuln.get('Description', ''),
                        'fixed_version': vuln.get('FixedVersion', ''),
                        'source': 'trivy'
                    })
    except (subprocess.TimeoutExpired, subprocess.CalledProcessError, json.JSONDecodeError):
        results['scan_results']['trivy'] = {'error': 'Trivy scan failed'}
    
    # Generate SBOM (Software Bill of Materials)
    try:
        sbom_result = subprocess.run([
            'trivy', 'image', '--format', 'spdx-json',
            image_name
        ], capture_output=True, text=True, timeout=180)
        
        if sbom_result.stdout:
            results['sbom'] = json.loads(sbom_result.stdout)
    except (subprocess.TimeoutExpired, subprocess.CalledProcessError, json.JSONDecodeError):
        results['sbom'] = {'error': 'SBOM generation failed'}
    
    return results
```
