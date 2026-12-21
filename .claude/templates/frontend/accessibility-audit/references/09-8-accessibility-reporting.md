# 8. Accessibility Reporting

_Reference example for the `09-8-accessibility-reporting` section. Loaded on demand from the main file._

```javascript
// accessibility-report-generator.js
class AccessibilityReportGenerator {
    generateHTMLReport(auditResults) {
        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Accessibility Audit Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .summary { background: #f0f0f0; padding: 20px; border-radius: 8px; }
        .score { font-size: 48px; font-weight: bold; }
        .score.good { color: #0f0; }
        .score.warning { color: #fa0; }
        .score.poor { color: #f00; }
        .violation { margin: 20px 0; padding: 15px; border: 1px solid #ddd; }
        .violation.critical { border-color: #f00; background: #fee; }
        .violation.serious { border-color: #fa0; background: #ffe; }
        .code { background: #f5f5f5; padding: 10px; font-family: monospace; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    </style>
</head>
<body>
    <h1>Accessibility Audit Report</h1>
    <p>Generated: ${new Date().toLocaleString()}</p>
    
    <div class="summary">
        <h2>Summary</h2>
        <div class="score ${this.getScoreClass(auditResults.summary.score)}">
            Score: ${auditResults.summary.score}/100
        </div>
        <p>WCAG ${auditResults.summary.wcagCompliance} Compliance</p>
        
        <h3>Violations by Impact</h3>
        <table>
            <tr>
                <th>Impact</th>
                <th>Count</th>
            </tr>
            ${Object.entries(auditResults.summary.violationsByImpact)
                .map(([impact, count]) => `
                    <tr>
                        <td>${impact}</td>
                        <td>${count}</td>
                    </tr>
                `).join('')}
        </table>
    </div>
    
    <h2>Detailed Violations</h2>
    ${auditResults.violations.map(violation => `
        <div class="violation ${violation.impact}">
            <h3>${violation.help}</h3>
            <p><strong>Rule:</strong> ${violation.id}</p>
            <p><strong>Impact:</strong> ${violation.impact}</p>
            <p>${violation.description}</p>
            
            <h4>Affected Elements (${violation.nodes.length})</h4>
            ${violation.nodes.map(node => `
                <div class="code">
                    <strong>Element:</strong> ${this.escapeHtml(node.html)}<br>
                    <strong>Selector:</strong> ${node.target.join(' ')}<br>
                    <strong>Fix:</strong> ${node.failureSummary}
                </div>
            `).join('')}
            
            <p><a href="${violation.helpUrl}" target="_blank">Learn more</a></p>
        </div>
    `).join('')}
    
    <h2>Manual Testing Required</h2>
    <ul>
        <li>Test with screen readers (NVDA, JAWS, VoiceOver)</li>
        <li>Test keyboard navigation thoroughly</li>
        <li>Test with browser zoom at 200%</li>
        <li>Test with Windows High Contrast mode</li>
        <li>Review content for plain language</li>
    </ul>
</body>
</html>
        `;
        
        return html;
    }
    
    generateJSONReport(auditResults) {
        return {
            metadata: {
                timestamp: new Date().toISOString(),
                url: auditResults.url,
                wcagVersion: '2.1',
                level: 'AA'
            },
            summary: auditResults.summary,
            violations: auditResults.violations.map(v => ({
                id: v.id,
                impact: v.impact,
                help: v.help,
                count: v.nodes.length,
                elements: v.nodes.map(n => ({
                    target: n.target.join(' '),
                    html: n.html
                }))
            })),
            passes: auditResults.passes,
            incomplete: auditResults.incomplete
        };
    }
}
```
