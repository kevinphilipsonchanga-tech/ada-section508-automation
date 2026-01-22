# 🚀 Quick Start Guide

## Installation & Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Project
```bash
npm run build
```

### 3. Run Your First Test
```bash
npm run dev -- https://www.w3.org
```

## Usage Examples (Next 5 minutes)

### Command Line - Basic
```bash
# Test a website
npx ts-node src/cli.ts https://example.com

# Generate HTML report
npx ts-node src/cli.ts https://example.com --html --output report.html

# Test with WCAG AAA
npx ts-node src/cli.ts https://example.com --wcag-aaa
```

### API - Analyze HTML
```typescript
import { analyzeHTML, generateHTMLReport } from './src/index';

const html = `
  <html lang="en">
    <body>
      <h1>Hello</h1>
      <img src="photo.jpg" alt="A photo" />
    </body>
  </html>
`;

const result = analyzeHTML(html);
console.log(`Score: ${result.score}/100`);
console.log(`Errors: ${result.summary.errors}`);

// Generate report
const report = generateHTMLReport(result);
```

### API - Analyze URL
```typescript
import { analyzeURL } from './src/index';

async function test() {
  const result = await analyzeURL('https://example.com', {
    wcagLevel: 'AA',
    includePerformance: true
  });

  console.log(`Score: ${result.score}/100`);
  console.log(`Issues: ${result.summary.total}`);
}

test();
```

## What Gets Tested

### ✅ Automatically Detected
- Missing alt text on images
- Low color contrast
- Form fields without labels
- Broken heading structure
- Generic link text ("click here")
- Keyboard accessibility issues
- ARIA attribute problems
- Missing language attribute
- And 60+ more checks

### 📊 Report Includes
- Overall accessibility score (0-100)
- Issue summary (errors, warnings)
- Detailed issue list with WCAG references
- How to fix each issue
- Performance metrics

## File Structure

```
ada-section508-automation/
├── src/
│   ├── analyzer.ts          # Main engine
│   ├── validators/          # Validation logic
│   ├── report.ts            # Report generation
│   ├── cli.ts               # Command line
│   └── index.ts             # API exports
├── examples/                # Usage examples
├── docs/                    # Full documentation
├── README.md                # Full guide
└── package.json             # Dependencies
```

## Common Tasks

### Test Multiple Sites
```bash
for url in "https://example.com" "https://example.com/about"; do
  npx ts-node src/cli.ts "$url" --html --output "${url##*/}.html"
done
```

### Run Tests
```bash
npm run test
npm run test:watch
```

### Lint Code
```bash
npm run lint
```

### Build for Production
```bash
npm run build
# Output in dist/
```

## Integration (Next Steps)

### GitHub Actions
```yaml
- name: Test Accessibility
  run: npx ts-node src/cli.ts https://example.com --wcag-aa
```

### Jest Tests
```typescript
import { analyzeURL } from 'ada-accessibility-framework';

test('site is accessible', async () => {
  const result = await analyzeURL('https://example.com');
  expect(result.summary.errors).toBe(0);
});
```

### Express Server
See `examples/express-api.ts` for full server example

## Need Help?

### Documentation
- 📖 [Full Usage Guide](./docs/USAGE.md)
- ⚙️ [Configuration Options](./docs/CONFIGURATION.md)
- 🐛 [Troubleshooting](./docs/TROUBLESHOOTING.md)
- 🤝 [Contributing Guide](./CONTRIBUTING.md)

### Resources
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WebAIM](https://webaim.org/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)

### Examples
- `examples/batch-analysis.ts` - Test multiple sites
- `examples/express-api.ts` - API server
- `examples/ci-integration.ts` - CI/CD pipeline

## Key Features

| Feature | Status |
|---------|--------|
| Analyze URLs | ✅ |
| Analyze HTML | ✅ |
| WCAG 2.1 Testing | ✅ |
| 69+ Checks | ✅ |
| HTML Reports | ✅ |
| JSON Reports | ✅ |
| CLI Tool | ✅ |
| API Library | ✅ |
| Accessibility Score | ✅ |
| Performance Metrics | ✅ |

## Score Interpretation

- **90-100**: Excellent ✅
- **70-89**: Good ✅
- **50-69**: Fair ⚠️
- **Below 50**: Poor ❌

## Next Steps

1. ✅ Install and test
2. ✅ Try with your website
3. ✅ Review issues found
4. ✅ Fix high-priority items
5. ✅ Set up automated testing
6. ✅ Monitor improvements

---

**Ready? Try it now:** `npm run dev -- https://example.com`

Happy testing! ♿ 🌐
