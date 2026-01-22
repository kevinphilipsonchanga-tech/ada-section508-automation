# Configuration Guide

## WCAG Compliance Levels

### Level A (Foundational)
Basic accessibility for people with disabilities.

```typescript
analyzeURL('https://example.com', { wcagLevel: 'A' });
```

**Includes:**
- 1.1.1 Non-text Content
- 1.3.1 Info and Relationships
- 2.1.1 Keyboard
- 2.4.1 Bypass Blocks
- 4.1.2 Name, Role, Value
- And more...

### Level AA (Recommended)
Significantly enhanced accessibility. **This is the recommended level** for most organizations.

```typescript
analyzeURL('https://example.com', { wcagLevel: 'AA' });
```

**Includes all Level A criteria plus:**
- 1.4.3 Contrast (Minimum) - 4.5:1 for normal text
- 2.4.3 Focus Order
- 2.4.7 Focus Visible
- 3.3.4 Error Prevention
- And more...

### Level AAA (Enhanced)
Enhanced accessibility for specialized content.

```typescript
analyzeURL('https://example.com', { wcagLevel: 'AAA' });
```

**Includes all Level AA criteria plus:**
- 1.4.6 Contrast (Enhanced) - 7:1 for normal text
- 1.4.5 Images of Text
- And more...

## Framework Options

```typescript
interface FrameworkOptions {
  url?: string;           // URL to analyze
  html?: string;          // HTML content to analyze
  wcagLevel?: WCAGLevel;  // 'A', 'AA', or 'AAA'
  timeout?: number;       // Request timeout in ms
  headless?: boolean;     // Use headless browser
  includePerformance?: boolean;  // Include performance metrics
  ignoredElements?: string[];    // CSS selectors to ignore
}
```

### Example Configuration

```typescript
import { analyzeURL } from 'ada-accessibility-framework';

const options = {
  wcagLevel: 'AAA',
  timeout: 20000,
  includePerformance: true,
  ignoredElements: [
    '.legacy-component',
    '#demo-section',
    '[data-a11y-ignore]'
  ]
};

const result = await analyzeURL('https://example.com', options);
```

## Environment Variables

Create a `.env` file in your project root:

```env
# Accessibility Framework Configuration
A11Y_WCAG_LEVEL=AA
A11Y_TIMEOUT=15000
A11Y_PERFORMANCE_METRICS=true
A11Y_OUTPUT_FORMAT=html

# Browser Configuration (for future headless support)
A11Y_HEADLESS=true
A11Y_BROWSER_TIMEOUT=30000
```

Usage in code:

```typescript
import dotenv from 'dotenv';

dotenv.config();

const wcagLevel = process.env.A11Y_WCAG_LEVEL || 'AA';
const timeout = parseInt(process.env.A11Y_TIMEOUT || '15000');
```

## Custom Configuration File

Create `a11y.config.js` in your project:

```javascript
module.exports = {
  wcagLevel: 'AA',
  timeout: 15000,
  includePerformance: true,
  
  // Pages to test
  pages: [
    'https://example.com',
    'https://example.com/about',
    'https://example.com/products'
  ],
  
  // Elements to ignore
  ignoredElements: [
    '.third-party-widget',
    '#legacy-content',
    '[data-a11y-ignore]'
  ],
  
  // Custom thresholds
  thresholds: {
    errorThreshold: 0,
    warningThreshold: 10,
    scoreThreshold: 80
  },
  
  // Reporters
  reporters: ['console', 'html', 'json'],
  
  // Output configuration
  output: {
    html: 'accessibility-report.html',
    json: 'results.json',
    junit: 'test-results.xml'
  }
};
```

## Configuration File Usage

```javascript
// test-a11y.js
const config = require('./a11y.config.js');
const { analyzeURL, generateHTMLReport } = require('ada-accessibility-framework');
const fs = require('fs');

async function runTests() {
  for (const page of config.pages) {
    const result = await analyzeURL(page, {
      wcagLevel: config.wcagLevel,
      timeout: config.timeout,
      includePerformance: config.includePerformance
    });
    
    // Check against thresholds
    if (result.summary.errors > config.thresholds.errorThreshold) {
      console.error(`Page ${page} has too many errors!`);
      process.exit(1);
    }
    
    if (result.score < config.thresholds.scoreThreshold) {
      console.warn(`Page ${page} score below threshold`);
    }
    
    // Generate reports
    if (config.reporters.includes('html')) {
      fs.writeFileSync(config.output.html, generateHTMLReport(result));
    }
  }
}

runTests();
```

## CLI Configuration

### Using Config File with CLI

```bash
# Option 1: Environment variable
A11Y_WCAG_LEVEL=AAA npx ada-accessibility https://example.com

# Option 2: Command-line override
npx ada-accessibility https://example.com \
  --wcag-aaa \
  --output report.html \
  --timeout 20000 \
  --performance
```

## Severity Thresholds

Configure when issues are marked as errors vs warnings:

```typescript
const customSeverity = {
  contrastRatio: {
    error: 2.5,    // Anything below this is critical
    warning: 4.5   // Anything below this is warning
  },
  missingAltText: {
    error: true    // Always error
  },
  genericLinkText: {
    error: false,  // Warning level
    warning: true
  }
};
```

## Performance Optimization

### Disable Unnecessary Checks

```typescript
// Only check critical issues
const minimalOptions = {
  wcagLevel: 'A',
  // This would skip AAA checks automatically
};

const result = analyzeHTML(html, minimalOptions);
```

### Parallel Processing

```typescript
import pLimit from 'p-limit';
import { analyzeURL } from 'ada-accessibility-framework';

async function analyzeMultiple(urls) {
  const limit = pLimit(5); // Max 5 concurrent requests
  
  const promises = urls.map(url =>
    limit(() => analyzeURL(url))
  );
  
  return Promise.all(promises);
}

const results = await analyzeMultiple([
  'https://example.com',
  'https://example.com/about',
  'https://example.com/contact'
]);
```

## Caching Results

```typescript
import { analyzeURL } from 'ada-accessibility-framework';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

class AccessibilityCache {
  private cacheDir = '.a11y-cache';

  constructor() {
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir);
    }
  }

  private getHash(url: string): string {
    return crypto.createHash('md5').update(url).digest('hex');
  }

  private getCachePath(url: string): string {
    return path.join(this.cacheDir, `${this.getHash(url)}.json`);
  }

  async analyze(url: string, ttl = 3600000): Promise<any> {
    const cachePath = this.getCachePath(url);
    
    // Check cache
    if (fs.existsSync(cachePath)) {
      const stat = fs.statSync(cachePath);
      const age = Date.now() - stat.mtime.getTime();
      
      if (age < ttl) {
        console.log(`Using cached result for ${url}`);
        return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
      }
    }

    // Fetch fresh result
    const result = await analyzeURL(url);
    fs.writeFileSync(cachePath, JSON.stringify(result, null, 2));
    
    return result;
  }

  clear(): void {
    fs.rmSync(this.cacheDir, { recursive: true, force: true });
  }
}

// Usage
const cache = new AccessibilityCache();
const result = await cache.analyze('https://example.com');
```

## Configuration by Environment

```typescript
const getConfig = (env: string) => {
  switch (env) {
    case 'production':
      return {
        wcagLevel: 'AA',
        timeout: 30000,
        strictMode: true
      };
    case 'staging':
      return {
        wcagLevel: 'AA',
        timeout: 20000,
        strictMode: false
      };
    case 'development':
      return {
        wcagLevel: 'A',
        timeout: 10000,
        strictMode: false
      };
    default:
      return {
        wcagLevel: 'AA',
        timeout: 15000,
        strictMode: false
      };
  }
};

const config = getConfig(process.env.NODE_ENV);
const result = await analyzeURL(url, config);
```

## Advanced Options

### Custom Headers

```typescript
// Future version will support:
const options = {
  headers: {
    'User-Agent': 'Mozilla/5.0...',
    'Accept-Language': 'en-US'
  }
};
```

### Proxy Configuration

```typescript
// Future version will support:
const options = {
  proxy: 'http://proxy.example.com:8080'
};
```

### Authentication

```typescript
// Future version will support:
const options = {
  auth: {
    username: 'user',
    password: 'pass'
  }
};
```
