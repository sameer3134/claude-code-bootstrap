# 2. Color Contrast Analysis

_Reference example for the `02-2-color-contrast-analysis` section. Loaded on demand from the main file._

```javascript
// color-contrast-analyzer.js
class ColorContrastAnalyzer {
    constructor() {
        this.wcagLevels = {
            'AA': { normal: 4.5, large: 3 },
            'AAA': { normal: 7, large: 4.5 }
        };
    }
    
    async analyzePageContrast(page) {
        const contrastIssues = [];
        
        // Extract all text elements with their styles
        const elements = await page.evaluate(() => {
            const allElements = document.querySelectorAll('*');
            const textElements = [];
            
            allElements.forEach(el => {
                if (el.innerText && el.innerText.trim()) {
                    const styles = window.getComputedStyle(el);
                    const rect = el.getBoundingClientRect();
                    
                    textElements.push({
                        text: el.innerText.trim(),
                        selector: el.tagName.toLowerCase() + 
                                 (el.id ? `#${el.id}` : '') +
                                 (el.className ? `.${el.className.split(' ').join('.')}` : ''),
                        color: styles.color,
                        backgroundColor: styles.backgroundColor,
                        fontSize: parseFloat(styles.fontSize),
                        fontWeight: styles.fontWeight,
                        position: { x: rect.x, y: rect.y },
                        isVisible: rect.width > 0 && rect.height > 0
                    });
                }
            });
            
            return textElements;
        });
        
        // Check contrast for each element
        for (const element of elements) {
            if (!element.isVisible) continue;
            
            const contrast = this.calculateContrast(
                element.color,
                element.backgroundColor
            );
            
            const isLargeText = this.isLargeText(
                element.fontSize,
                element.fontWeight
            );
            
            const requiredContrast = isLargeText ? 
                this.wcagLevels.AA.large : 
                this.wcagLevels.AA.normal;
            
            if (contrast < requiredContrast) {
                contrastIssues.push({
                    selector: element.selector,
                    text: element.text.substring(0, 50) + '...',
                    currentContrast: contrast.toFixed(2),
                    requiredContrast,
                    foreground: element.color,
                    background: element.backgroundColor,
                    recommendation: this.generateColorRecommendation(
                        element.color,
                        element.backgroundColor,
                        requiredContrast
                    )
                });
            }
        }
        
        return contrastIssues;
    }
    
    calculateContrast(foreground, background) {
        const rgb1 = this.parseColor(foreground);
        const rgb2 = this.parseColor(background);
        
        const l1 = this.relativeLuminance(rgb1);
        const l2 = this.relativeLuminance(rgb2);
        
        const lighter = Math.max(l1, l2);
        const darker = Math.min(l1, l2);
        
        return (lighter + 0.05) / (darker + 0.05);
    }
    
    relativeLuminance(rgb) {
        const [r, g, b] = rgb.map(val => {
            val = val / 255;
            return val <= 0.03928 ? 
                val / 12.92 : 
                Math.pow((val + 0.055) / 1.055, 2.4);
        });
        
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    
    generateColorRecommendation(foreground, background, targetRatio) {
        // Suggest adjusted colors that meet contrast requirements
        const suggestions = [];
        
        // Try darkening foreground
        const darkerFg = this.adjustColorForContrast(
            foreground,
            background,
            targetRatio,
            'darken'
        );
        if (darkerFg) {
            suggestions.push({
                type: 'darken-foreground',
                color: darkerFg,
                contrast: this.calculateContrast(darkerFg, background)
            });
        }
        
        // Try lightening background
        const lighterBg = this.adjustColorForContrast(
            background,
            foreground,
            targetRatio,
            'lighten'
        );
        if (lighterBg) {
            suggestions.push({
                type: 'lighten-background',
                color: lighterBg,
                contrast: this.calculateContrast(foreground, lighterBg)
            });
        }
        
        return suggestions;
    }
}

// CSS for high contrast mode
const highContrastStyles = `
@media (prefers-contrast: high) {
    :root {
        --text-primary: #000;
        --text-secondary: #333;
        --bg-primary: #fff;
        --bg-secondary: #f0f0f0;
        --border-color: #000;
    }
    
    * {
        border-color: var(--border-color) !important;
    }
    
    a {
        text-decoration: underline !important;
        text-decoration-thickness: 2px !important;
    }
    
    button, input, select, textarea {
        border: 2px solid var(--border-color) !important;
    }
}

@media (prefers-color-scheme: dark) and (prefers-contrast: high) {
    :root {
        --text-primary: #fff;
        --text-secondary: #ccc;
        --bg-primary: #000;
        --bg-secondary: #1a1a1a;
        --border-color: #fff;
    }
}
`;
```
