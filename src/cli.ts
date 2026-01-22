import * as fs from "fs";
import * as path from "path";
import chalk from "chalk";
import { AccessibilityAnalyzer } from "./analyzer";
import { ReportGenerator } from "./report";
import { FrameworkOptions, WCAGLevel } from "./types";

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    printHelp();
    process.exit(0);
  }

  const url = args[0];
  const wcagLevel = (args.includes("--wcag-aaa") ? WCAGLevel.AAA : WCAGLevel.AA) as WCAGLevel;
  const outputFormat = args.includes("--json") ? "json" : args.includes("--html") ? "html" : "console";
  const outputFile = args.includes("--output") ? args[args.indexOf("--output") + 1] : null;
  const includePerformance = args.includes("--performance");

  try {
    console.log(chalk.blue.bold("\n🔍 ADA Section 508 Accessibility Framework\n"));
    console.log(chalk.cyan(`Testing: ${url}`));
    console.log(chalk.cyan(`WCAG Level: ${wcagLevel}`));
    console.log(chalk.cyan(`Output Format: ${outputFormat}`));
    console.log(chalk.cyan(`Including Performance Metrics: ${includePerformance ? "Yes" : "No"}\n`));

    const analyzer = new AccessibilityAnalyzer();
    const options: FrameworkOptions = {
      wcagLevel,
      includePerformance,
      timeout: 15000
    };

    console.log(chalk.yellow("Analyzing page..."));

    const result = await analyzer.analyzeUrl(url, options);

    // Generate report in requested format
    let report: string;
    let fileExtension: string;

    if (outputFormat === "json") {
      report = ReportGenerator.generateJSONReport(result);
      fileExtension = ".json";
    } else if (outputFormat === "html") {
      report = ReportGenerator.generateHTMLReport(result);
      fileExtension = ".html";
    } else {
      ReportGenerator.generateConsoleReport(result);
      report = "";
    }

    // Save to file if specified
    if (outputFile) {
      const filename = outputFile.endsWith(fileExtension) ? outputFile : `${outputFile}${fileExtension}`;
      fs.writeFileSync(filename, report);
      console.log(chalk.green(`\n✓ Report saved to: ${filename}`));
    }

    // Exit with appropriate code
    if (result.summary.errors > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error(chalk.red.bold("\n✗ Error during accessibility analysis:"));
    console.error(chalk.red((error as Error).message));
    process.exit(1);
  }
}

function printHelp(): void {
  console.log(`
${chalk.bold.cyan("ADA Section 508 Accessibility Testing Framework")}

${chalk.bold("Usage:")}
  npx ts-node src/cli.ts <URL> [options]

${chalk.bold("Arguments:")}
  <URL>              URL of the page to analyze

${chalk.bold("Options:")}
  --wcag-aa          Test against WCAG 2.1 Level AA (default)
  --wcag-aaa         Test against WCAG 2.1 Level AAA
  --console          Output to console (default)
  --json             Output as JSON
  --html             Output as HTML report
  --output <file>    Save report to file
  --performance      Include performance metrics
  --help, -h         Show this help message

${chalk.bold("Examples:")}
  npx ts-node src/cli.ts https://example.com
  npx ts-node src/cli.ts https://example.com --wcag-aaa --html --output report.html
  npx ts-node src/cli.ts https://example.com --json --output results.json
  npx ts-node src/cli.ts https://example.com --performance
  `);
}

// Run CLI
main();
