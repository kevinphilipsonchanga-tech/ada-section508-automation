import * as cheerio from "cheerio";
import axios from "axios";
import { AccessibilityIssue, TestResult, SeverityLevel, WCAGLevel, FrameworkOptions } from "../types";
import {
  ContrastChecker,
  AltTextValidator,
  AriaValidator,
  SemanticValidator,
  KeyboardValidator
} from "./index";

export class AccessibilityAnalyzer {
  private $: cheerio.CheerioAPI | null = null;
  private html: string = "";
  private url: string = "";
  private issues: AccessibilityIssue[] = [];

  async analyzeUrl(url: string, options: FrameworkOptions = {}): Promise<TestResult> {
    this.url = url;
    this.issues = [];

    try {
      const response = await axios.get(url, { timeout: options.timeout || 10000 });
      this.html = response.data;
    } catch (error) {
      throw new Error(`Failed to fetch URL: ${error}`);
    }

    return this.analyzeHTML(this.html, options);
  }

  analyzeHTML(html: string, options: FrameworkOptions = {}): TestResult {
    this.html = html;
    this.$ = cheerio.load(html);
    this.issues = [];

    const wcagLevel = options.wcagLevel || WCAGLevel.AA;
    const startTime = performance.now();

    // Run all validators
    this.validateContrast();
    this.validateImages();
    this.validateForms();
    this.validateHeadingStructure();
    this.validateLinks();
    this.validateAriaAttributes();
    this.validateKeyboardAccess();
    this.validateLanguageAttribute();
    this.validateSkipLinks();
    this.validateButtonsAndControls();

    const loadTime = performance.now() - startTime;

    const summary = {
      total: this.issues.length,
      errors: this.issues.filter(i => i.severity === SeverityLevel.ERROR).length,
      warnings: this.issues.filter(i => i.severity === SeverityLevel.WARNING).length,
      info: this.issues.filter(i => i.severity === SeverityLevel.INFO).length,
      success: this.issues.filter(i => i.severity === SeverityLevel.SUCCESS).length
    };

    const score = this.calculateAccessibilityScore(summary);

    return {
      url: this.url,
      timestamp: new Date(),
      pageTitle: this.$?.("title").text() || "Untitled",
      issues: this.issues,
      summary,
      performanceMetrics: options.includePerformance
        ? {
            loadTime,
            totalElements: this.$?.("*").length || 0,
            accessibleElements: this.countAccessibleElements()
          }
        : undefined,
      score
    };
  }

  private validateContrast(): void {
    if (!this.$) return;

    this.$("body *").each((_, element) => {
      const $el = this.$(element);
      const style = $el.attr("style") || "";
      const color = this.extractColor(style, "color") || this.extractColorFromClass(element, "color");
      const bgColor = this.extractColor(style, "background") || this.extractColorFromClass(element, "background");

      if (color && bgColor) {
        const result = ContrastChecker.validateContrast(color, bgColor);
        if (!result.passes) {
          this.issues.push({
            id: "low-contrast",
            type: "contrast",
            severity: SeverityLevel.ERROR,
            wcagLevel: WCAGLevel.AA,
            wcagCriteria: "1.4.3 Contrast (Minimum)",
            message: `Low color contrast ratio: ${result.ratio}:1 (minimum required: ${result.minRequired}:1)`,
            element: $el.html()?.substring(0, 50),
            selector: `${element.name}${$el.attr("class") ? "." + $el.attr("class")?.split(" ")[0] : ""}`,
            recommendation: "Increase color contrast to meet WCAG standards"
          });
        }
      }
    });
  }

  private validateImages(): void {
    if (!this.$) return;

    this.$("img").each((_, element) => {
      const $el = this.$(element);
      const src = $el.attr("src");
      const alt = $el.attr("alt");
      const role = $el.attr("role");

      // Check alt text
      if (role !== "presentation" && role !== "none") {
        const altIssue = AltTextValidator.validateAltText(src || "", alt, `<img src="${src}" alt="${alt}" />`);
        if (altIssue) {
          this.issues.push(altIssue);
        }
      }

      // Check for title attribute as fallback
      if (!alt && !$el.attr("title")) {
        this.issues.push({
          id: "image-no-description",
          type: "alt-text",
          severity: SeverityLevel.WARNING,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "1.1.1 Non-text Content",
          message: `Image lacks alternative text: ${src}`,
          recommendation: "Add descriptive alt text or title attribute"
        });
      }
    });
  }

  private validateForms(): void {
    if (!this.$) return;

    this.$("input, select, textarea").each((_, element) => {
      const $el = this.$(element);
      const id = $el.attr("id");
      const name = $el.attr("name");
      const ariaLabel = $el.attr("aria-label");

      if (!id && !name) {
        this.issues.push({
          id: "form-input-no-identifier",
          type: "forms",
          severity: SeverityLevel.ERROR,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "1.3.1 Info and Relationships",
          message: `Form input has no id or name attribute`,
          recommendation: "Add unique id and name attributes to form inputs"
        });
      }

      // Check for associated label
      if (id) {
        const label = this.$(`label[for="${id}"]`);
        if (label.length === 0 && !ariaLabel) {
          this.issues.push({
            id: "form-no-label",
            type: "forms",
            severity: SeverityLevel.ERROR,
            wcagLevel: WCAGLevel.A,
            wcagCriteria: "1.3.1 Info and Relationships",
            message: `Form input has no associated label: ${id}`,
            recommendation: 'Use <label for="id"> or aria-label to associate labels with form inputs'
          });
        }
      }

      // Validate required attribute
      if ($el.attr("required")) {
        const requiredIndicator = this.$(`label[for="${id}"] *:contains("*")`).length > 0;
        if (!requiredIndicator && !ariaLabel?.includes("required")) {
          this.issues.push({
            id: "form-required-indicator",
            type: "forms",
            severity: SeverityLevel.WARNING,
            wcagLevel: WCAGLevel.AA,
            wcagCriteria: "3.2.2 On Input",
            message: `Required field has no visual indicator: ${id}`,
            recommendation: "Indicate required fields visually and programmatically"
          });
        }
      }
    });
  }

  private validateHeadingStructure(): void {
    if (!this.$) return;

    const headings: any[] = [];
    this.$("h1, h2, h3, h4, h5, h6").each((_, element) => {
      headings.push(element);
    });

    const structureIssues = SemanticValidator.validateHeadingStructure(headings);
    this.issues.push(...structureIssues);
  }

  private validateLinks(): void {
    if (!this.$) return;

    this.$("a").each((_, element) => {
      const $el = this.$(element);
      const href = $el.attr("href");
      const text = $el.text().trim();
      const ariaLabel = $el.attr("aria-label");

      const linkIssue = SemanticValidator.validateLinkText(href || "", text || ariaLabel);
      if (linkIssue) {
        this.issues.push(linkIssue);
      }

      // Check for keyboard accessibility
      if (!href) {
        this.issues.push({
          id: "anchor-no-href",
          type: "keyboard",
          severity: SeverityLevel.WARNING,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "2.1.1 Keyboard",
          message: "Anchor element has no href attribute",
          recommendation: "Add href attribute or use button element instead"
        });
      }
    });
  }

  private validateAriaAttributes(): void {
    if (!this.$) return;

    this.$("[aria-hidden='true']").each((_, element) => {
      const issue = AriaValidator.validateAriaHidden(element);
      if (issue) {
        this.issues.push(issue);
      }
    });

    this.$("[role]").each((_, element) => {
      const $el = this.$(element);
      const role = $el.attr("role");
      const ariaLabel = $el.attr("aria-label") || $el.attr("aria-labelledby");

      if (["button", "link", "tab", "menuitem"].includes(role || "")) {
        if (!ariaLabel && $el.text().trim().length === 0) {
          this.issues.push({
            id: "aria-no-accessible-name",
            type: "aria",
            severity: SeverityLevel.ERROR,
            wcagLevel: WCAGLevel.A,
            wcagCriteria: "4.1.2 Name, Role, Value",
            message: `Element with role="${role}" has no accessible name`,
            recommendation: "Provide aria-label, aria-labelledby, or visible text content"
          });
        }
      }
    });
  }

  private validateKeyboardAccess(): void {
    if (!this.$) return;

    // Check for positive tabindex
    this.$("[tabindex]").each((_, element) => {
      const tabindex = this.$(element).attr("tabindex");
      const value = parseInt(tabindex || "0");

      if (value > 0) {
        this.issues.push({
          id: "positive-tabindex",
          type: "keyboard",
          severity: SeverityLevel.WARNING,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "2.4.3 Focus Order",
          message: `Positive tabindex value found: ${value}`,
          recommendation: "Use negative tabindex to remove from tab order or 0 for default"
        });
      }
    });

    // Check for clickable non-semantic elements
    this.$("div[onclick], span[onclick]").each((_, element) => {
      const $el = this.$(element);
      const role = $el.attr("role");

      if (!role) {
        this.issues.push({
          id: "clickable-non-semantic",
          type: "keyboard",
          severity: SeverityLevel.ERROR,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "2.1.1 Keyboard",
          message: `Clickable ${$el.prop("tagName")} element lacks role attribute`,
          recommendation: "Use semantic elements like <button> or add proper role attribute"
        });
      }
    });
  }

  private validateLanguageAttribute(): void {
    if (!this.$) return;

    const htmlTag = this.$("html");
    const lang = htmlTag.attr("lang");

    if (!lang) {
      this.issues.push({
        id: "page-language-missing",
        type: "semantic",
        severity: SeverityLevel.ERROR,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "3.1.1 Language of Page",
        message: "Page <html> element lacks lang attribute",
        recommendation: 'Add lang attribute to <html> element (e.g., <html lang="en">)'
      });
    }
  }

  private validateSkipLinks(): void {
    if (!this.$) return;

    // Check for skip to main content link
    const skipLink = this.$('a[href="#main"], a:contains("Skip to main")');
    if (skipLink.length === 0) {
      this.issues.push({
        id: "skip-link-missing",
        type: "keyboard",
        severity: SeverityLevel.INFO,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "2.4.1 Bypass Blocks",
        message: "No skip to main content link found",
        recommendation: "Add a skip link at the beginning of the page to bypass navigation"
      });
    }
  }

  private validateButtonsAndControls(): void {
    if (!this.$) return;

    this.$("button").each((_, element) => {
      const $el = this.$(element);
      const text = $el.text().trim();
      const ariaLabel = $el.attr("aria-label");

      if (!text && !ariaLabel) {
        this.issues.push({
          id: "button-no-accessible-name",
          type: "semantic",
          severity: SeverityLevel.ERROR,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "4.1.2 Name, Role, Value",
          message: "Button has no accessible name",
          recommendation: "Add visible button text or aria-label attribute"
        });
      }
    });
  }

  private extractColor(style: string, property: string): string | null {
    const regex = new RegExp(`${property}\\s*:\\s*([#\\w]+)`);
    const match = style.match(regex);
    return match ? match[1] : null;
  }

  private extractColorFromClass(element: any, property: string): string | null {
    // Simplified - would need CSS parser for full implementation
    const className = this.$(element).attr("class");
    if (className?.includes("text-red")) return "#ff0000";
    if (className?.includes("text-blue")) return "#0000ff";
    return null;
  }

  private countAccessibleElements(): number {
    if (!this.$) return 0;

    let count = 0;
    this.$("button, a, input, select, textarea, [role]").each(() => {
      count++;
    });

    return count;
  }

  private calculateAccessibilityScore(summary: any): number {
    // Score calculation:
    // 100 - (errors * 15) - (warnings * 5) - (info * 1)
    const errorPenalty = summary.errors * 15;
    const warningPenalty = summary.warnings * 5;
    const infoPenalty = summary.info * 1;

    const score = Math.max(0, 100 - errorPenalty - warningPenalty - infoPenalty);
    return Math.round(score);
  }
}
