/**
 * Example: Continuous Integration
 * 
 * Use this in your CI/CD pipeline to enforce accessibility standards
 */

import { analyzeURL } from '../src/index';
import { SeverityLevel } from '../src/types';

interface CIConfig {
  maxErrors: number;
  maxWarnings: number;
  minScore: number;
  urls: string[];
}

async function runAccessibilityCI(config: CIConfig): Promise<boolean> {
  console.log('\n🔍 Running Accessibility CI Checks\n');

  const results = [];
  let passed = true;

  for (const url of config.urls) {
    try {
      console.log(`Testing: ${url}`);

      const result = await analyzeURL(url);

      results.push({
        url,
        score: result.score,
        errors: result.summary.errors,
        warnings: result.summary.warnings
      });

      // Check error threshold
      if (result.summary.errors > config.maxErrors) {
        console.error(`  ✗ FAIL: Too many errors (${result.summary.errors} > ${config.maxErrors})`);
        passed = false;
      }

      // Check warning threshold
      if (result.summary.warnings > config.maxWarnings) {
        console.warn(`  ⚠ WARNING: Too many warnings (${result.summary.warnings} > ${config.maxWarnings})`);
      }

      // Check score threshold
      if (result.score < config.minScore) {
        console.error(`  ✗ FAIL: Score too low (${result.score} < ${config.minScore})`);
        passed = false;
      }

      if (passed) {
        console.log(`  ✓ PASS: Score ${result.score}/100\n`);
      }
    } catch (error) {
      console.error(`  ✗ ERROR: ${(error as Error).message}\n`);
      passed = false;
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));

  for (const result of results) {
    const status = result.errors <= config.maxErrors && result.score >= config.minScore
      ? '✓ PASS'
      : '✗ FAIL';
    console.log(`${status} | ${result.url}`);
    console.log(`     Score: ${result.score} | Errors: ${result.errors} | Warnings: ${result.warnings}`);
  }

  console.log('='.repeat(60) + '\n');

  return passed;
}

// CI Configuration
const ciConfig: CIConfig = {
  maxErrors: 0,           // No critical errors allowed
  maxWarnings: 10,        // Max 10 warnings
  minScore: 80,           // Minimum score of 80
  urls: [
    'https://example.com',
    'https://example.com/about',
    'https://example.com/products'
  ]
};

// Run CI checks
runAccessibilityCI(ciConfig)
  .then(passed => {
    if (passed) {
      console.log('✓ All accessibility checks passed!');
      process.exit(0);
    } else {
      console.error('✗ Accessibility checks failed!');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

// Export for use in test frameworks
export { runAccessibilityCI, CIConfig };
