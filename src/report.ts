import Table from "cli-table3";
import chalk from "chalk";
import { TestResult, SeverityLevel, DetailedReport, AccessibilityIssue } from "../types";

export class ReportGenerator {
  static generateConsoleReport(result: TestResult): void {
    console.log("\n" + "=".repeat(80));
    console.log(chalk.bold.cyan("ACCESSIBILITY TEST REPORT"));
    console.log("=".repeat(80) + "\n");

    // Header Info
    console.log(chalk.bold("Page Information:"));
    console.log(`  URL: ${chalk.blue(result.url)}`);
    console.log(`  Title: ${result.pageTitle}`);
    console.log(`  Tested: ${result.timestamp.toLocaleString()}`);
    console.log(`  Accessibility Score: ${this.scoreToColor(result.score)} ${result.score}/100${chalk.reset()}\n`);

    // Summary
    this.printSummary(result.summary);

    // Performance metrics if available
    if (result.performanceMetrics) {
      this.printPerformanceMetrics(result.performanceMetrics);
    }

    // Issues by severity
    if (result.issues.length > 0) {
      this.printIssuesByCategory(result.issues);
    } else {
      console.log(chalk.green.bold("✓ No accessibility issues found!\n"));
    }
  }

  static generateJSONReport(result: TestResult): string {
    return JSON.stringify(result, null, 2);
  }

  static generateHTMLReport(result: TestResult): string {
    const issuesByCategory = this.categorizeIssues(result.issues);
    const scoreClass = result.score >= 80 ? "success" : result.score >= 60 ? "warning" : "danger";

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Accessibility Report - ${result.pageTitle}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background: #f5f5f5;
            color: #333;
            line-height: 1.6;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }
        header {
            background: white;
            padding: 30px;
            border-radius: 8px;
            margin-bottom: 30px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        h1 {
            margin-bottom: 10px;
            color: #2c3e50;
        }
        .score-badge {
            display: inline-block;
            padding: 15px 30px;
            border-radius: 50%;
            font-size: 32px;
            font-weight: bold;
            text-align: center;
            margin: 20px 0;
        }
        .score-badge.success { background: #27ae60; color: white; }
        .score-badge.warning { background: #f39c12; color: white; }
        .score-badge.danger { background: #e74c3c; color: white; }
        .url-info {
            margin-top: 15px;
            padding: 10px;
            background: #ecf0f1;
            border-radius: 4px;
            word-break: break-all;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .summary-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .summary-card.error { border-left-color: #e74c3c; }
        .summary-card.warning { border-left-color: #f39c12; }
        .summary-card.info { border-left-color: #3498db; }
        .summary-card h3 {
            font-size: 24px;
            margin-bottom: 5px;
        }
        .summary-card p {
            color: #7f8c8d;
            font-size: 14px;
        }
        .issues-section {
            margin-bottom: 40px;
        }
        .issues-section h2 {
            padding-bottom: 10px;
            border-bottom: 2px solid #ecf0f1;
            margin-bottom: 20px;
            color: #2c3e50;
        }
        .issue-item {
            background: white;
            padding: 20px;
            margin-bottom: 15px;
            border-radius: 8px;
            border-left: 4px solid;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .issue-item.error { border-left-color: #e74c3c; }
        .issue-item.warning { border-left-color: #f39c12; }
        .issue-item.info { border-left-color: #3498db; }
        .issue-header {
            display: flex;
            justify-content: space-between;
            align-items: start;
            margin-bottom: 10px;
        }
        .issue-title {
            font-weight: bold;
            font-size: 16px;
            color: #2c3e50;
        }
        .issue-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .issue-badge.error { background: #e74c3c; color: white; }
        .issue-badge.warning { background: #f39c12; color: white; }
        .issue-badge.info { background: #3498db; color: white; }
        .wcag-criteria {
            display: inline-block;
            background: #ecf0f1;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            margin-right: 10px;
        }
        .issue-content {
            margin-top: 10px;
        }
        .issue-message {
            margin-bottom: 8px;
            color: #555;
        }
        .issue-recommendation {
            background: #f0f8ff;
            padding: 10px;
            border-left: 3px solid #3498db;
            margin-top: 10px;
            font-size: 14px;
            border-radius: 4px;
        }
        .issue-code {
            background: #2c3e50;
            color: #ecf0f1;
            padding: 10px;
            border-radius: 4px;
            font-family: "Courier New", monospace;
            font-size: 12px;
            margin-top: 10px;
            overflow-x: auto;
            max-height: 150px;
        }
        footer {
            text-align: center;
            padding: 20px;
            color: #7f8c8d;
            font-size: 12px;
            margin-top: 40px;
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>📊 Accessibility Compliance Report</h1>
            <div class="score-badge ${scoreClass}">${result.score}</div>
            <p style="margin-top: 10px;"><strong>Page Title:</strong> ${this.escapeHtml(result.pageTitle)}</p>
            <div class="url-info">
                <strong>URL:</strong> <a href="${result.url}" target="_blank">${this.escapeHtml(result.url)}</a>
            </div>
            <p style="margin-top: 10px; color: #7f8c8d;">Generated: ${result.timestamp.toLocaleString()}</p>
        </header>

        <div class="summary-grid">
            <div class="summary-card error">
                <h3>${result.summary.errors}</h3>
                <p>Critical Issues</p>
            </div>
            <div class="summary-card warning">
                <h3>${result.summary.warnings}</h3>
                <p>Warnings</p>
            </div>
            <div class="summary-card info">
                <h3>${result.summary.total}</h3>
                <p>Total Issues</p>
            </div>
        </div>

        ${this.generateIssuesHTML(issuesByCategory)}

        <footer>
            <p>Generated by ADA Section 508 Automation Framework</p>
            <p>WCAG 2.1 Compliance Testing</p>
        </footer>
    </div>
</body>
</html>`;
  }

  private static generateIssuesHTML(categorized: Map<string, AccessibilityIssue[]>): string {
    if (categorized.size === 0) {
      return '<div class="issues-section"><h2>✓ No Issues Found</h2></div>';
    }

    let html = "";

    for (const [category, issues] of categorized) {
      html += `<div class="issues-section">
                <h2>${this.categoryCaps(category)} (${issues.length})</h2>`;

      for (const issue of issues) {
        html += `<div class="issue-item ${issue.severity}">
                    <div class="issue-header">
                        <div>
                            <div class="issue-title">${this.escapeHtml(issue.message)}</div>
                            <span class="wcag-criteria">${issue.wcagCriteria}</span>
                            <span class="wcag-criteria">WCAG ${issue.wcagLevel}</span>
                        </div>
                        <span class="issue-badge ${issue.severity}">${issue.severity}</span>
                    </div>
                    <div class="issue-content">
                        <div class="issue-message">${this.escapeHtml(issue.message)}</div>
                        <div class="issue-recommendation">
                            <strong>How to fix:</strong> ${this.escapeHtml(issue.recommendation)}
                        </div>
                        ${issue.code ? `<div class="issue-code">${this.escapeHtml(issue.code)}</div>` : ""}
                    </div>
                </div>`;
      }

      html += "</div>";
    }

    return html;
  }

  private static printSummary(summary: any): void {
    const table = new Table({
      head: [
        chalk.bold("Metric"),
        chalk.bold("Count"),
        chalk.bold("Status")
      ],
      style: { head: [], border: ["cyan"] },
      colWidths: [20, 15, 40]
    });

    table.push(
      ["Total Issues", chalk.bold(summary.total), summary.total === 0 ? chalk.green("✓ None") : chalk.red("✗")],
      ["Critical Errors", chalk.bold(summary.errors), summary.errors === 0 ? chalk.green("✓ None") : chalk.red(`✗ ${summary.errors}`)],
      ["Warnings", chalk.bold(summary.warnings), summary.warnings === 0 ? chalk.green("✓ None") : chalk.yellow(`⚠ ${summary.warnings}`)],
      ["Info Messages", chalk.bold(summary.info), summary.info === 0 ? chalk.green("✓ None") : chalk.cyan(`ⓘ ${summary.info}`)],
      ["Passing Checks", chalk.bold(summary.success), chalk.green(`✓ ${summary.success}`)]
    );

    console.log(table.toString());
    console.log();
  }

  private static printPerformanceMetrics(metrics: any): void {
    console.log(chalk.bold("Performance Metrics:"));
    console.log(`  Load Time: ${metrics.loadTime.toFixed(2)}ms`);
    console.log(`  Total Elements: ${metrics.totalElements}`);
    console.log(`  Accessible Elements: ${metrics.accessibleElements}`);
    console.log();
  }

  private static printIssuesByCategory(issues: AccessibilityIssue[]): void {
    const categorized = this.categorizeIssues(issues);

    for (const [category, categoryIssues] of categorized) {
      console.log(chalk.bold.red(`\n${this.categoryCaps(category)} (${categoryIssues.length}):`));
      console.log("-".repeat(60));

      const table = new Table({
        head: [
          chalk.bold("Severity"),
          chalk.bold("Issue"),
          chalk.bold("WCAG")
        ],
        style: { head: [], border: ["grey"] },
        colWidths: [12, 35, 13]
      });

      for (const issue of categoryIssues.slice(0, 10)) {
        const severity = issue.severity === SeverityLevel.ERROR
          ? chalk.red("✗ ERROR")
          : issue.severity === SeverityLevel.WARNING
          ? chalk.yellow("⚠ WARNING")
          : chalk.blue("ⓘ INFO");

        table.push([
          severity,
          issue.message.substring(0, 32) + (issue.message.length > 32 ? "..." : ""),
          `${issue.wcagCriteria.substring(0, 10)}`
        ]);
      }

      console.log(table.toString());

      if (categoryIssues.length > 10) {
        console.log(chalk.grey(`  ... and ${categoryIssues.length - 10} more issues`));
      }
    }

    console.log("\n" + "=".repeat(80) + "\n");
  }

  private static categorizeIssues(issues: AccessibilityIssue[]): Map<string, AccessibilityIssue[]> {
    const categories = new Map<string, AccessibilityIssue[]>();

    for (const issue of issues) {
      if (!categories.has(issue.type)) {
        categories.set(issue.type, []);
      }
      categories.get(issue.type)!.push(issue);
    }

    return categories;
  }

  private static categoryCaps(category: string): string {
    return category.charAt(0).toUpperCase() + category.slice(1);
  }

  private static scoreToColor(score: number): string {
    if (score >= 80) return chalk.green.bold(`${score}`);
    if (score >= 60) return chalk.yellow.bold(`${score}`);
    return chalk.red.bold(`${score}`);
  }

  private static escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
}
