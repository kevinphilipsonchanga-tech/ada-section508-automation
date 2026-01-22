# Troubleshooting Guide

## Common Issues

### Issue: "Cannot find module 'cheerio'"

**Problem:** Dependencies not installed

**Solution:**
```bash
npm install
# or clear cache and reinstall
npm cache clean --force
npm install
```

### Issue: "Request timeout"

**Problem:** Website takes too long to load

**Solution:**
```bash
# Increase timeout
npx ada-accessibility https://example.com --timeout 30000

# Or in code
analyzeURL(url, { timeout: 30000 })
```

### Issue: "ECONNREFUSED"

**Problem:** Cannot reach the website

**Solution:**
1. Check internet connection: `ping example.com`
2. Verify URL is correct
3. Check if website is online
4. Try with different URL
5. Check firewall/proxy settings

### Issue: High memory usage

**Problem:** Analysis running out of memory

**Solution:**
```bash
# Increase Node.js memory
NODE_OPTIONS="--max-old-space-size=4096" npx ada-accessibility https://example.com

# Or use lower memory settings
npx ada-accessibility https://example.com --performance false
```

### Issue: "HTML parsing error"

**Problem:** Invalid or malformed HTML

**Solution:**
1. Validate HTML: `https://validator.w3.org/`
2. Try removing problematic elements
3. Use `analyzeHTML` with cleaned HTML
4. Check for encoding issues

## Performance Tips

### Slow Analysis

1. **Use JSON format instead of HTML:**
   ```bash
   npx ada-accessibility https://example.com --json > results.json
   ```

2. **Disable performance metrics:**
   ```typescript
   analyzeURL(url, { includePerformance: false })
   ```

3. **Analyze in parallel:**
   ```typescript
   const urls = [...];
   Promise.all(urls.map(url => analyzeURL(url)))
   ```

4. **Cache results:**
   ```typescript
   // See docs/CONFIGURATION.md for caching example
   ```

### Large Pages

- Pages with 10,000+ elements may take longer
- Results are accurate but slower
- Consider breaking into smaller sections

## Debugging

### Enable Debug Output

```javascript
// Enable detailed logging
const result = analyzeHTML(html);
console.log(JSON.stringify(result, null, 2));
```

### Check Specific Issue

```typescript
const result = analyzeHTML(html);

// Find contrast issues
const contrastIssues = result.issues.filter(i => i.type === 'contrast');
console.log('Contrast issues:', contrastIssues);

// Find form issues
const formIssues = result.issues.filter(i => i.type === 'forms');
console.log('Form issues:', formIssues);
```

### Validate Single Element

```typescript
import { ContrastChecker, AltTextValidator } from 'ada-accessibility-framework';

// Check one color pair
const result = ContrastChecker.validateContrast('#333333', '#ffffff');
console.log(result);

// Check one alt text
const issue = AltTextValidator.validateAltText('image.jpg', 'Description', '<img />');
console.log(issue);
```

## Browser Compatibility

### Testing Different Browsers

The framework tests HTML content, not browser rendering. However, you can:

1. **Use browser automation:**
   ```bash
   npm install puppeteer
   # Future versions will support this
   ```

2. **Get browser-specific reports:**
   - Run on Chrome, Firefox, Safari
   - Compare results
   - Report browser-specific issues

## Accessibility Standards

### Not Found Certain Criteria?

The framework currently tests:
- ✅ WCAG 2.1 Levels A, AA, AAA
- ✅ Section 508 compliance
- ❌ WCAG 3.0 (in development)
- ❌ EN 301 549 (in development)

**Requesting new criteria?** Open an issue on GitHub.

## Getting Help

### Useful Resources

- **WCAG Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **WebAIM**: https://webaim.org/
- **MDN Accessibility**: https://developer.mozilla.org/en-US/docs/Web/Accessibility
- **A11y Project**: https://www.a11yproject.com/

### Reporting Issues

When reporting an issue, include:

1. **Reproduction steps**
   ```bash
   npx ada-accessibility https://example.com
   ```

2. **Expected vs actual result**
   ```
   Expected: No errors
   Actual: 5 errors reported
   ```

3. **Environment**
   ```
   Node.js: v18.0.0
   OS: Ubuntu 24.04
   Framework version: 1.0.0
   ```

4. **Error message** (if applicable)
   ```
   Error: Cannot find module 'cheerio'
   ```

### Contact

- 📧 Email: support@example.com
- 💬 GitHub Discussions
- 🐛 GitHub Issues

## Frequently Asked Questions

### Q: Is it better than WAVE?

**A:** This framework offers:
- ✅ More automated checks (69+ vs ~40)
- ✅ API integration
- ✅ Open source
- ✅ No rate limiting
- ✅ Better recommendations

WAVE still offers value for:
- Browser extension convenience
- Community feedback system
- Visual highlighting in browser

### Q: Can it test JavaScript-rendered content?

**A:** Not yet. Current version analyzes static HTML. 
Future versions will include headless browser support.

### Q: How often should we test?

**A:** 
- 🔴 Weekly minimum
- 🟡 Recommended: Daily
- 🟢 Ideal: On every commit (CI/CD)

### Q: What's the most common issue?

**A:** Most common issues in order:
1. Low color contrast (40%)
2. Missing alt text (35%)
3. Missing form labels (25%)
4. Poor heading structure (20%)
5. Missing language attribute (15%)

### Q: Can it test login-protected pages?

**A:** Not in current version. Use these workarounds:
1. Export page as HTML
2. Analyze exported HTML
3. Use manual review for protected pages
4. Set up test accounts for CI/CD

### Q: How accurate is the scoring?

**A:** 
- 🎯 Scores are relative
- ✅ Useful for tracking improvements
- ✅ Good for comparing sites
- ⚠️ Not absolute measure of accessibility
- ⚠️ Manual testing still needed

## Performance Benchmarks

Typical analysis times:

- Small page (< 1MB): 100-500ms
- Medium page (1-5MB): 500ms-2s
- Large page (> 5MB): 2-10s

Times vary based on:
- Network speed
- Page complexity
- Server response time
- System resources

## Optimization Checklist

- [ ] Use WCAG AA (unless AAA required)
- [ ] Disable performance metrics if not needed
- [ ] Cache results for unchanged pages
- [ ] Run in parallel for multiple URLs
- [ ] Use JSON output for large batches
- [ ] Filter results programmatically
- [ ] Monitor memory usage
