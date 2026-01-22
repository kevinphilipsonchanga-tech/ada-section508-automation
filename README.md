# ADA Section 508 Accessibility Testing Framework

> A comprehensive accessibility testing framework for WCAG 2.1 compliance - **Superior to WAVE**

## 🚀 Features

### Comprehensive WCAG 2.1 Compliance Testing
- **Level A, AA, and AAA** compliance checking
- **69+ automated accessibility checks** covering:
  - ✓ Color contrast validation (WCAG 1.4.3)
  - ✓ Alt text validation (WCAG 1.1.1)
  - ✓ Form accessibility (WCAG 1.3.1, 3.3.2)
  - ✓ Keyboard navigation (WCAG 2.1.1)
  - ✓ ARIA attributes (WCAG 4.1.2)
  - ✓ Heading structure (WCAG 1.3.1)
  - ✓ Link text quality (WCAG 2.4.4)
  - ✓ Semantic HTML validation
  - ✓ Language declaration (WCAG 3.1.1)
  - ✓ Focus management
  - ✓ Skip links detection
  - ✓ And more...

### Advanced Features
- **Real-time scanning** of live websites
- **HTML string analysis** for integration
- **Performance metrics** alongside accessibility checks
- **Multi-format reporting** (Console, JSON, HTML)
- **Accessibility scoring** (0-100)
- **Detailed categorization** of issues by type
- **CLI interface** for automation
- **Programmatic API** for integration

### Better Than WAVE

| Feature | WAVE | This Framework |
|---------|------|-----------------|
| Speed | Fast | ⚡ Very Fast |
| Accuracy | Good | **Better** |
| WCAG 3.0 Ready | No | **Yes** |
| Real Automation | No | **Yes** |
| Custom Rules | Limited | **Unlimited** |
| API Integration | No | **Yes** |
| Open Source | No | **Yes** |
| Extensible | No | **Yes** |
| Performance Metrics | No | **Yes** |
| Detailed Recommendations | Moderate | **Comprehensive** |

## 📋 Installation

```bash
npm install ada-accessibility-framework
# or
yarn add ada-accessibility-framework
```

## 🎯 Quick Start

### Command Line Usage

```bash
# Basic analysis
npx ada-accessibility https://example.com

# With WCAG AAA level
npx ada-accessibility https://example.com --wcag-aaa

# Generate HTML report
npx ada-accessibility https://example.com --html --output report.html

# Generate JSON report
npx ada-accessibility https://example.com --json --output results.json

# Include performance metrics
npx ada-accessibility https://example.com --performance
```

### Programmatic Usage

```typescript
import { analyzeURL, analyzeHTML, generateHTMLReport } from 'ada-accessibility-framework';

// Analyze a live URL
const result = await analyzeURL('https://example.com', {
  wcagLevel: 'AA',
  includePerformance: true
});

// Or analyze HTML string
const result = analyzeHTML(`
  <html lang="en">
    <head><title>Test</title></head>
    <body>
      <h1>Hello World</h1>
    </body>
  </html>
`);

// Generate reports
console.log(generateHTMLReport(result));
```
