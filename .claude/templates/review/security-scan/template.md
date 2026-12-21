---
model: claude-sonnet-4-0
description: Security Scan Report & Orchestration
complexity: advanced
priority: critical
tags: ["security", "review", "orchestration"]
depends_on: []
chains_to: ["backend/security-scan", "frontend/security-scan", "cloud/security-scan"]
skip_if: []
version: 1.0.0

---
## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

# Security Scan Report & Orchestration

This is the orchestration and reporting template for security scanning. It coordinates domain-specific scans and generates comprehensive security reports with actionable insights.

For domain-specific scanning, use the appropriate template:
- **Backend** (SAST, API security, secret detection, dependency scanning): `backend/security-scan.md`
- **Frontend** (XSS, CSRF, clickjacking, security headers, CSP): `frontend/security-scan.md`
- **Cloud** (IaC scanning, container security, CI/CD pipelines, infrastructure hardening): `cloud/security-scan.md`

## Requirements
$ARGUMENTS

## Instructions

### 1. Security Report Generation

Generate comprehensive security reports with actionable insights:

**Advanced Reporting System**
> Full python example (86 lines) is in [references/01-1-security-report-generation.md](references/01-1-security-report-generation.md). Read it when you need the details.

**References**:
{% for ref in vuln.references %}
- [{{ ref.title }}]({{ ref.url }})
{% endfor %}

---
{% endfor %}

## Tool Effectiveness Analysis
{% for tool in tool_analysis %}
### {{ tool.name }}
- **Vulnerabilities Found**: {{ tool.found_count }}
- **False Positives**: {{ tool.false_positives }}%
- **Execution Time**: {{ tool.execution_time }}s
- **Coverage**: {{ tool.coverage }}%
- **Recommendation**: {{ tool.recommendation }}
{% endfor %}
"""
    
    def generate_comprehensive_report(self, scan_results: Dict[str, Any]) -> Dict[str, str]:
        """Generate all report formats"""
        # Process scan results
        metrics = self._calculate_metrics(scan_results)
        risk_assessment = self._assess_risk(scan_results, metrics)
        compliance_status = self._check_compliance(scan_results)
        
        # Generate different report formats
        reports = {
            'executive_summary': self._generate_executive_summary(
                metrics, risk_assessment, compliance_status
            ),
            'detailed_report': self._generate_detailed_report(scan_results),
            'json_report': json.dumps({
                'metadata': {
                    'timestamp': datetime.now().isoformat(),
                    'version': '2.0',
                    'format': 'sarif-2.1.0'
                },
                'metrics': metrics.__dict__,
                'vulnerabilities': scan_results.get('vulnerabilities', []),
                'risk_assessment': risk_assessment,
                'compliance': compliance_status
            }, indent=2),
            'sarif_report': self._generate_sarif_report(scan_results)
        }
        
        return reports
    
    def _calculate_metrics(self, scan_results: Dict[str, Any]) -> SecurityMetrics:
        """Calculate security metrics from scan results"""
        vulnerabilities = scan_results.get('vulnerabilities', [])
        
        severity_counts = {'CRITICAL': 0, 'HIGH': 0, 'MEDIUM': 0, 'LOW': 0}
        for vuln in vulnerabilities:
            severity = vuln.get('severity', 'UNKNOWN').upper()
            if severity in severity_counts:
                severity_counts[severity] += 1
        
        return SecurityMetrics(
            total_vulnerabilities=len(vulnerabilities),
            critical_count=severity_counts['CRITICAL'],
            high_count=severity_counts['HIGH'],
            medium_count=severity_counts['MEDIUM'],
            low_count=severity_counts['LOW'],
            tools_used=scan_results.get('tools_used', []),
            scan_duration=scan_results.get('scan_duration', 0),
            coverage_percentage=scan_results.get('coverage', 0),
            false_positive_rate=scan_results.get('false_positive_rate', 0)
        )
    
    def _assess_risk(self, scan_results: Dict[str, Any], metrics: SecurityMetrics) -> Dict[str, Any]:
        """Perform comprehensive risk assessment"""
        # Calculate risk score (0-100)
        risk_score = min(100, (
            metrics.critical_count * 25 +
            metrics.high_count * 15 +
            metrics.medium_count * 5 +
            metrics.low_count * 1
        ))
        
        # Determine risk level
        if risk_score >= 80:
            risk_level = 'CRITICAL'
        elif risk_score >= 60:
            risk_level = 'HIGH'
        elif risk_score >= 30:
            risk_level = 'MEDIUM'
        else:
            risk_level = 'LOW'
        
        # Business impact assessment
        business_impact = {
            'data_breach_probability': min(95, risk_score + metrics.critical_count * 10),
            'service_disruption_risk': min(90, risk_score * 0.8),
            'compliance_violation_risk': min(100, risk_score + (metrics.critical_count * 5)),
            'reputation_damage_potential': min(85, risk_score * 0.9)
        }
        
        return {
            'score': risk_score,
            'level': risk_level,
            'business_impact': business_impact,
            'trending': self._calculate_risk_trend(scan_results),
            'peer_comparison': self._compare_with_industry_standards(risk_score)
        }
    
    def _generate_sarif_report(self, scan_results: Dict[str, Any]) -> str:
        """Generate SARIF 2.1.0 compliant report"""
        sarif_report = {
            "version": "2.1.0",
            "$schema": "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json",
            "runs": []
        }
        
        # Group findings by tool
        tools_data = {}
        for vuln in scan_results.get('vulnerabilities', []):
            tool = vuln.get('tool', 'unknown')
            if tool not in tools_data:
                tools_data[tool] = []
            tools_data[tool].append(vuln)
        
        # Create run for each tool
        for tool_name, vulnerabilities in tools_data.items():
            run = {
                "tool": {
                    "driver": {
                        "name": tool_name,
                        "version": "1.0.0",
                        "informationUri": f"https://docs.{tool_name}.com"
                    }
                },
                "results": []
            }
            
            for vuln in vulnerabilities:
                result = {
                    "ruleId": vuln.get('type', 'unknown'),
                    "message": {
                        "text": vuln.get('description', vuln.get('title', 'Security issue detected'))
                    },
                    "level": self._map_severity_to_sarif_level(vuln.get('severity', 'medium')),
                    "locations": [{
                        "physicalLocation": {
                            "artifactLocation": {
                                "uri": vuln.get('file_path', 'unknown')
                            },
                            "region": {
                                "startLine": vuln.get('line_number', 1)
                            }
                        }
                    }]
                }
                
                if vuln.get('cwe'):
                    result["properties"] = {
                        "cwe": vuln.get('cwe'),
                        "confidence": vuln.get('confidence', 'medium')
                    }
                
                run["results"].append(result)
            
            sarif_report["runs"].append(run)
        
        return json.dumps(sarif_report, indent=2)
    
    def _map_severity_to_sarif_level(self, severity: str) -> str:
        """Map severity to SARIF level"""
        mapping = {
            'CRITICAL': 'error',
            'HIGH': 'error',
            'MEDIUM': 'warning',
            'LOW': 'note'
        }
        return mapping.get(severity.upper(), 'warning')

# Usage example
report_generator = SecurityReportGenerator()

# Sample scan results
sample_results = {
    'vulnerabilities': [
        {
            'tool': 'bandit',
            'severity': 'HIGH',
            'title': 'SQL Injection vulnerability',
            'description': 'Parameterized query missing',
            'file_path': 'api/users.py',
            'line_number': 45,
            'cwe': 'CWE-89'
        }
    ],
    'tools_used': ['bandit', 'safety', 'trivy'],
    'scan_duration': 120.5,
    'coverage': 85.2
}

reports = report_generator.generate_comprehensive_report(sample_results)
> Full text example (52 lines) is in [references/02-sample-scan-results.md](references/02-sample-scan-results.md). Read it when you need the details.

**Detailed Findings with Remediation Code**
> Full json example (167 lines) is in [references/03-sample-scan-results.md](references/03-sample-scan-results.md). Read it when you need the details.

### 2. Cross-Command Integration

### Complete Security-First Development Workflow

**Secure API Development Pipeline**
> Full bash example (22 lines) is in [references/04-complete-security-first-development-work.md](references/04-complete-security-first-development-work.md). Read it when you need the details.

**Integrated Security Configuration**
> Full python example (79 lines) is in [references/05-complete-security-first-development-work.md](references/05-complete-security-first-development-work.md). Read it when you need the details.

**API Security Integration**
> Full python example (64 lines) is in [references/06-complete-security-first-development-work.md](references/06-complete-security-first-development-work.md). Read it when you need the details.

**Database Security Integration**
> Full python example (57 lines) is in [references/07-complete-security-first-development-work.md](references/07-complete-security-first-development-work.md). Read it when you need the details.

**Monitoring and Alerting Integration**
> Full python example (78 lines) is in [references/08-complete-security-first-development-work.md](references/08-complete-security-first-development-work.md). Read it when you need the details.

This integrated approach ensures that security is built into every aspect of the application lifecycle, from development through deployment and monitoring.

## Related Templates

- **`backend/security-scan.md`** -- Backend SAST, API security, dependency scanning, secret detection, and backend remediation patterns
- **`frontend/security-scan.md`** -- Frontend XSS/CSRF/clickjacking detection, CSP validation, security headers, and client-side remediation
- **`cloud/security-scan.md`** -- IaC scanning (Checkov, tfsec, kube-score), container security, CI/CD pipelines, and infrastructure hardening

## Output Format

1. **Executive Security Report**: Business-focused risk assessment
2. **Detailed Technical Findings**: Code-level vulnerabilities with fixes
3. **SARIF Compliance Report**: Industry-standard security report format
4. **Compliance Assessment**: OWASP, NIST, ISO 27001 compliance mapping
5. **Business Impact Analysis**: Risk quantification and cost estimates
6. **Cross-Command Integration**: Orchestrated security across all templates

**Key Features**:
- Multi-tool integration: Aggregates results from backend, frontend, and cloud scans
- Business context: Risk scoring with financial impact estimates
- Compliance-focused: Built-in OWASP Top 10, CWE, and regulatory mappings
- Actionable insights: Specific remediation code and deployment guidance
- Cross-command orchestration: Coordinates security across all domain templates

Focus on actionable remediation that can be implemented immediately while maintaining application functionality.
