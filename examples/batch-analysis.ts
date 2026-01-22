#!/usr/bin/env node

/**
 * Example: Batch Accessibility Testing
 * 
 * This script demonstrates how to:
 * - Test multiple URLs
 * - Generate reports in different formats
 * - Compare results
 * - Export to CSV
 */

import { analyzeURL, generateHTMLReport, generateJSONReport } from '../src/index';
import { WCAGLevel } from '../src/types';
import * as fs from 'fs';
import * as path from 'path';

interface ScanConfig {
  urls: string[];
  wcagLevel: WCAGLevel;
  reportDir: string;
}

async function batchAnalysis(config: ScanConfig): Promise<void> {
  console.log('\n📊 Starting Batch Accessibility Analysis\n');

  // Create report directory
  if (!fs.existsSync(config.reportDir)) {
    fs.mkdirSync(config.reportDir, { recursive: true });
  }

  const results = [];
  const timestamp = new Date().toISOString().split('T')[0];

  for (const url of config.urls) {
    try {
      console.log(`🔍 Analyzing: ${url}`);

      const result = await analyzeURL(url, {
        wcagLevel: config.wcagLevel,
        includePerformance: true,
        timeout: 15000
      });

      results.push(result);

      // Generate HTML report
      const htmlReport = generateHTMLReport(result);
      const domain = new URL(url).hostname.replace('www.', '');
      const htmlPath = path.join(config.reportDir, `${domain}-${timestamp}.html`);
      fs.writeFileSync(htmlPath, htmlReport);
      console.log(`   ✓ HTML Report: ${htmlPath}`);

      // Generate JSON report
      const jsonReport = generateJSONReport(result);
      const jsonPath = path.join(config.reportDir, `${domain}-${timestamp}.json`);
      fs.writeFileSync(jsonPath, jsonReport);
      console.log(`   ✓ JSON Report: ${jsonPath}`);

      console.log(`   Score: ${result.score}/100 | Errors: ${result.summary.errors} | Warnings: ${result.summary.warnings}\n`);
    } catch (error) {
      console.error(`   ✗ Error: ${(error as Error).message}\n`);
    }
  }

  // Generate summary CSV
  if (results.length > 0) {
    generateSummaryCSV(results, config.reportDir, timestamp);
  }

  console.log(`\n✓ Analysis Complete: ${results.length}/${config.urls.length} sites analyzed\n`);
}

function generateSummaryCSV(results: any[], reportDir: string, timestamp: string): void {
  const csvPath = path.join(reportDir, `summary-${timestamp}.csv`);

  const headers = ['URL', 'Title', 'Score', 'Errors', 'Warnings', 'Info', 'Total Issues', 'Load Time (ms)'];
  const rows = results.map(r => [
    r.url,
    r.pageTitle,
    r.score,
    r.summary.errors,
    r.summary.warnings,
    r.summary.info,
    r.summary.total,
    r.performanceMetrics?.loadTime.toFixed(2) || 'N/A'
  ]);

  const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
  fs.writeFileSync(csvPath, csv);
  console.log(`📋 Summary CSV: ${csvPath}`);
}

// Example configuration
const config: ScanConfig = {
  urls: [
    'https://www.w3.org',
    'https://www.google.com',
    'https://github.com'
  ],
  wcagLevel: WCAGLevel.AA,
  reportDir: './accessibility-reports'
};

// Run the batch analysis
batchAnalysis(config).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
