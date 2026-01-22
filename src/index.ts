import { AccessibilityAnalyzer } from "./analyzer";
import { ReportGenerator } from "./report";
import { ContrastChecker, AltTextValidator, SemanticValidator, KeyboardValidator } from "./validators/index";
import { AccessibilityIssue, SeverityLevel, TestResult, WCAGLevel, FrameworkOptions } from "./types";

/**
 * Main API Export
 * Usage:
 * import { analyzeURL, analyzeHTML } from 'ada-accessibility-framework';
 *
 * // Analyze a live URL
 * const result = await analyzeURL('https://example.com');
 *
 * // Analyze HTML string
 * const result = analyzeHTML('<html>...</html>');
 */

export async function analyzeURL(url: string, options?: FrameworkOptions): Promise<TestResult> {
  const analyzer = new AccessibilityAnalyzer();
  return analyzer.analyzeUrl(url, options);
}

export function analyzeHTML(html: string, options?: FrameworkOptions): TestResult {
  const analyzer = new AccessibilityAnalyzer();
  return analyzer.analyzeHTML(html, options);
}

export function generateHTMLReport(result: TestResult): string {
  return ReportGenerator.generateHTMLReport(result);
}

export function generateJSONReport(result: TestResult): string {
  return ReportGenerator.generateJSONReport(result);
}

export function generateConsoleReport(result: TestResult): void {
  ReportGenerator.generateConsoleReport(result);
}

// Export all types
export * from "./types";

// Export validators for direct use
export {
  ContrastChecker,
  AltTextValidator,
  SemanticValidator,
  KeyboardValidator
};
