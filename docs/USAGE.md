# Usage Guide

## Installation

### From NPM

```bash
npm install ada-accessibility-framework
yarn add ada-accessibility-framework
pnpm add ada-accessibility-framework
```

### Development Installation

```bash
git clone https://github.com/kevinphilipsonchanga-tech/ada-section508-automation.git
cd ada-section508-automation
npm install
npm run build
```

## CLI Usage

### Basic Scan

```bash
npx ada-accessibility https://example.com
```

### Save HTML Report

```bash
npx ada-accessibility https://example.com \
  --html \
  --output accessibility-report.html
```

### Save JSON Report

```bash
npx ada-accessibility https://example.com \
  --json \
  --output results.json
```

### WCAG Level AAA Compliance

```bash
npx ada-accessibility https://example.com --wcag-aaa
```

### Include Performance Metrics

```bash
npx ada-accessibility https://example.com --performance
```

### Combine Options

```bash
npx ada-accessibility https://example.com \
  --wcag-aaa \
  --html \
  --performance \
  --output report.html
```

## Programmatic API

### Basic HTML Analysis

```typescript
import { analyzeHTML } from 'ada-accessibility-framework';

const html = `
  <html lang="en">
    <head>
      <title>Test Page</title>
    </head>
    <body>
      <h1>Welcome</h1>
      <img src="photo.jpg" />
      <a href="/page">Click here</a>
    </body>
  </html>
`;

const result = analyzeHTML(html);

console.log(`Score: ${result.score}/100`);
console.log(`Errors: ${result.summary.errors}`);
console.log(`Warnings: ${result.summary.warnings}`);
```

### Analyze Live URL

```typescript
import { analyzeURL, generateHTMLReport } from 'ada-accessibility-framework';
import * as fs from 'fs';

async function scanWebsite() {
  const result = await analyzeURL('https://example.com', {
    wcagLevel: 'AA',
    includePerformance: true,
    timeout: 15000
  });

  // Generate and save report
  const report = generateHTMLReport(result);
  fs.writeFileSync('report.html', report);
  
  console.log(`Analysis complete: ${result.score}/100`);
}

scanWebsite().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
```

### Process Results Programmatically

```typescript
import { analyzeHTML } from 'ada-accessibility-framework';
import { SeverityLevel } from 'ada-accessibility-framework';

const result = analyzeHTML(htmlContent);

// Filter by severity
const errors = result.issues.filter(i => i.severity === SeverityLevel.ERROR);
const warnings = result.issues.filter(i => i.severity === SeverityLevel.WARNING);

// Filter by issue type
const contrastIssues = result.issues.filter(i => i.type === 'contrast');
const formIssues = result.issues.filter(i => i.type === 'forms');

// Group by WCAG criteria
const grouped = {};
for (const issue of result.issues) {
  const criteria = issue.wcagCriteria;
  if (!grouped[criteria]) {
    grouped[criteria] = [];
  }
  grouped[criteria].push(issue);
}

console.log(JSON.stringify(grouped, null, 2));
```

### Use Individual Validators

```typescript
import { 
  ContrastChecker, 
  AltTextValidator,
  SemanticValidator,
  KeyboardValidator 
} from 'ada-accessibility-framework';

// Check color contrast
const contrastResult = ContrastChecker.validateContrast(
  '#666666',  // foreground
  '#ffffff',  // background
  16,         // font size
  'AA'        // WCAG level
);

if (!contrastResult.passes) {
  console.log(`Contrast ratio: ${contrastResult.ratio}:1`);
  console.log(`Required: ${contrastResult.minRequired}:1`);
}

// Check alt text
const altIssue = AltTextValidator.validateAltText(
  'photo.jpg',
  'A sunset over the ocean',
  '<img src="photo.jpg" alt="A sunset over the ocean" />'
);

console.log(altIssue); // null if passes, issue object if fails
```

## Integration Examples

### GitHub Actions

```yaml
name: Accessibility Testing

on: [push, pull_request]

jobs:
  a11y:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install ada-accessibility-framework
      
      - name: Run accessibility tests
        run: |
          npx ada-accessibility https://example.com \
            --wcag-aa \
            --html \
            --output a11y-report.html
      
      - name: Upload report
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: accessibility-report
          path: a11y-report.html
```

### NPM Script Integration

```json
{
  "scripts": {
    "test:a11y": "ada-accessibility https://example.com --json",
    "test:a11y:report": "ada-accessibility https://example.com --html --output report.html",
    "test:a11y:strict": "ada-accessibility https://example.com --wcag-aaa",
    "ci:a11y": "ada-accessibility https://example.com --wcag-aa && echo 'Accessibility passed'"
  }
}
```

### Jest/Vitest Integration

```typescript
import { analyzeURL } from 'ada-accessibility-framework';

describe('Website Accessibility', () => {
  let result;

  beforeAll(async () => {
    result = await analyzeURL('https://example.com');
  });

  test('should have no critical errors', () => {
    expect(result.summary.errors).toBe(0);
  });

  test('should have acceptable score', () => {
    expect(result.score).toBeGreaterThanOrEqual(80);
  });

  test('should have proper headings', () => {
    const headingIssues = result.issues.filter(
      i => i.id.includes('heading')
    );
    expect(headingIssues.length).toBe(0);
  });

  test('should have alt text on images', () => {
    const altIssues = result.issues.filter(
      i => i.type === 'alt-text'
    );
    expect(altIssues.length).toBe(0);
  });
});
```

### Express.js Middleware

```typescript
import express from 'express';
import { analyzeHTML } from 'ada-accessibility-framework';

const app = express();

// Middleware to analyze responses
app.use((req, res, next) => {
  const originalSend = res.send;

  res.send = function(data) {
    if (typeof data === 'string' && data.includes('<html')) {
      const result = analyzeHTML(data);
      res.setHeader('X-Accessibility-Score', result.score);
      res.setHeader('X-Accessibility-Errors', result.summary.errors);
    }
    return originalSend.call(this, data);
  };

  next();
});

app.get('/', (req, res) => {
  res.send('<html lang="en"><body><h1>Hello</h1></body></html>');
});

app.listen(3000);
```

### Build Tools Integration

```javascript
// rollup.config.js
import { analyzeHTML } from 'ada-accessibility-framework';
import fs from 'fs';

export default {
  input: 'src/main.js',
  output: { file: 'dist/bundle.js', format: 'iife' },
  plugins: [
    {
      name: 'accessibility-check',
      generateBundle() {
        // Check built HTML
        const html = fs.readFileSync('dist/index.html', 'utf8');
        const result = analyzeHTML(html);
        
        if (result.summary.errors > 0) {
          throw new Error(
            `Build contains ${result.summary.errors} accessibility errors`
          );
        }
      }
    }
  ]
};
```

## Understanding Results

### Result Structure

```typescript
{
  url: 'https://example.com',
  timestamp: Date,
  pageTitle: 'Page Title',
  issues: AccessibilityIssue[],
  summary: {
    total: 5,
    errors: 2,
    warnings: 3,
    info: 0,
    success: 47
  },
  performanceMetrics: {
    loadTime: 234.5,
    totalElements: 156,
    accessibleElements: 89
  },
  score: 72
}
```

### Issue Structure

```typescript
{
  id: 'low-contrast',
  type: 'contrast',
  severity: 'error',
  wcagLevel: 'AA',
  wcagCriteria: '1.4.3 Contrast (Minimum)',
  message: 'Low color contrast ratio: 2.5:1 (minimum required: 4.5:1)',
  recommendation: 'Increase color contrast to meet WCAG standards',
  element: '<p style="color: #999">...',
  selector: 'p.light-text'
}
```

## Troubleshooting

### Common Issues

**URL not accessible**
```bash
# Check network connectivity
ping example.com

# Test with curl
curl https://example.com
```

**Timeout errors**
```bash
# Increase timeout
npx ada-accessibility https://example.com --timeout 30000
```

**Memory issues with large pages**
```bash
# Increase Node.js memory
NODE_OPTIONS="--max-old-space-size=4096" npx ada-accessibility https://example.com
```

### Debug Mode

```typescript
import { analyzeHTML } from 'ada-accessibility-framework';

const result = analyzeHTML(html);

// Print all issues
console.log(JSON.stringify(result.issues, null, 2));

// Count by type
const counts = {};
for (const issue of result.issues) {
  counts[issue.type] = (counts[issue.type] || 0) + 1;
}
console.log(counts);
```

## Performance Tips

1. **Cache results** for unchanged pages
2. **Use JSON format** for large-scale processing
3. **Filter issues** programmatically to reduce data
4. **Run in parallel** for multiple URLs using workers
5. **Batch analyze** pages using the API

## Best Practices

1. ✅ Run accessibility tests regularly
2. ✅ Fix errors before fixing warnings
3. ✅ Aim for score > 80
4. ✅ Automate in CI/CD
5. ✅ Use both automated and manual testing
6. ✅ Include accessibility in design reviews
7. ✅ Train team on accessibility
8. ✅ Document accessibility decisions
