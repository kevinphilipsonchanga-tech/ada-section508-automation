import { AccessibilityIssue, SeverityLevel, WCAGLevel } from "../types";

export class ContrastChecker {
  /**
   * Validates color contrast ratios against WCAG guidelines
   * WCAG AA: 4.5:1 for normal text, 3:1 for large text
   * WCAG AAA: 7:1 for normal text, 4.5:1 for large text
   */
  static validateContrast(
    foreground: string,
    background: string,
    fontSize: number = 16,
    wcagLevel: WCAGLevel = WCAGLevel.AA
  ): { ratio: number; passes: boolean; minRequired: number } {
    const fgRgb = this.hexToRgb(foreground);
    const bgRgb = this.hexToRgb(background);

    const ratio = this.calculateContrastRatio(fgRgb, bgRgb);

    // Determine if text is large (18pt or 14pt bold)
    const isLargeText = fontSize >= 18 || (fontSize >= 14 && fontSize < 18);

    let minRequired: number;
    if (wcagLevel === WCAGLevel.AAA) {
      minRequired = isLargeText ? 4.5 : 7;
    } else {
      minRequired = isLargeText ? 3 : 4.5;
    }

    return {
      ratio: Math.round(ratio * 100) / 100,
      passes: ratio >= minRequired,
      minRequired
    };
  }

  static hexToRgb(hex: string): { r: number; g: number; b: number } {
    // Remove hash if present
    hex = hex.replace("#", "");

    // Handle shorthand hex
    if (hex.length === 3) {
      hex = hex.split("").map(char => char + char).join("");
    }

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    return { r, g, b };
  }

  static calculateContrastRatio(
    rgb1: { r: number; g: number; b: number },
    rgb2: { r: number; g: number; b: number }
  ): number {
    const l1 = this.getRelativeLuminance(rgb1);
    const l2 = this.getRelativeLuminance(rgb2);

    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);

    return (lighter + 0.05) / (darker + 0.05);
  }

  private static getRelativeLuminance(rgb: {
    r: number;
    g: number;
    b: number;
  }): number {
    const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(val => {
      const sVal = val / 255;
      return sVal <= 0.03928 ? sVal / 12.92 : Math.pow((sVal + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
}

export class AltTextValidator {
  /**
   * Validates that images have meaningful alt text
   */
  static validateAltText(src: string, alt: string | undefined, context: string): AccessibilityIssue | null {
    if (!alt) {
      return {
        id: "alt-text-missing",
        type: "alt-text",
        severity: SeverityLevel.ERROR,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "1.1.1 Non-text Content",
        message: `Image missing alt text: ${src}`,
        recommendation: "Provide descriptive alt text that conveys the meaning and purpose of the image",
        code: context
      };
    }

    if (alt.trim().length === 0) {
      return {
        id: "alt-text-empty",
        type: "alt-text",
        severity: SeverityLevel.ERROR,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "1.1.1 Non-text Content",
        message: `Image has empty alt text: ${src}`,
        recommendation: "Provide meaningful alt text or mark as decorative with empty alt if appropriate",
        code: context
      };
    }

    if (alt.toLowerCase().includes("image of") || alt.toLowerCase().includes("picture of")) {
      return {
        id: "alt-text-redundant",
        type: "alt-text",
        severity: SeverityLevel.WARNING,
        wcagLevel: WCAGLevel.AA,
        wcagCriteria: "1.1.1 Non-text Content",
        message: `Alt text contains redundant "image of" prefix: ${alt}`,
        recommendation: "Remove redundant phrases like 'image of' or 'picture of' from alt text",
        code: context
      };
    }

    return null;
  }
}

export class AriaValidator {
  /**
   * Validates proper ARIA attribute usage
   */
  static validateAriaLabel(label: string | undefined, role: string | undefined): AccessibilityIssue | null {
    if (role && !label) {
      return {
        id: "aria-missing-label",
        type: "aria",
        severity: SeverityLevel.WARNING,
        wcagLevel: WCAGLevel.AA,
        wcagCriteria: "4.1.2 Name, Role, Value",
        message: `ARIA role "${role}" found without aria-label or aria-labelledby`,
        recommendation: "Provide aria-label or aria-labelledby for interactive elements with ARIA roles",
        code: role
      };
    }

    return null;
  }

  static validateAriaHidden(element: any): AccessibilityIssue | null {
    const ariaHidden = element.getAttribute?.("aria-hidden");
    if (ariaHidden === "true") {
      // Check if element has interactive content
      const hasInteractive = element.querySelector?.("button, a, input, select, textarea");
      if (hasInteractive) {
        return {
          id: "aria-hidden-interactive",
          type: "aria",
          severity: SeverityLevel.ERROR,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "4.1.2 Name, Role, Value",
          message: "Element with aria-hidden='true' contains interactive content",
          recommendation: "Remove aria-hidden from elements containing interactive controls"
        };
      }
    }

    return null;
  }
}

export class SemanticValidator {
  /**
   * Validates proper use of semantic HTML elements
   */
  static validateHeadingStructure(headings: any[]): AccessibilityIssue[] {
    const issues: AccessibilityIssue[] = [];

    if (headings.length === 0) {
      issues.push({
        id: "no-headings",
        type: "semantic",
        severity: SeverityLevel.ERROR,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "1.3.1 Info and Relationships",
        message: "Page contains no heading elements",
        recommendation: "Use h1-h6 elements to structure page content hierarchically"
      });
    }

    let lastLevel = 0;
    for (let i = 0; i < headings.length; i++) {
      const level = parseInt(headings[i].tagName[1]);

      if (i === 0 && level !== 1) {
        issues.push({
          id: "heading-structure-invalid",
          type: "semantic",
          severity: SeverityLevel.WARNING,
          wcagLevel: WCAGLevel.AA,
          wcagCriteria: "1.3.1 Info and Relationships",
          message: `Page should start with H1, but starts with H${level}`,
          recommendation: "Start page structure with an H1 element"
        });
      }

      if (level > lastLevel + 1 && lastLevel > 0) {
        issues.push({
          id: "heading-level-skip",
          type: "semantic",
          severity: SeverityLevel.WARNING,
          wcagLevel: WCAGLevel.AA,
          wcagCriteria: "1.3.1 Info and Relationships",
          message: `Heading structure skips from H${lastLevel} to H${level}`,
          recommendation: "Use sequential heading levels without skipping levels"
        });
      }

      lastLevel = level;
    }

    return issues;
  }

  static validateLinkText(href: string, text: string | undefined): AccessibilityIssue | null {
    if (!text || text.trim().length === 0) {
      return {
        id: "link-no-text",
        type: "links",
        severity: SeverityLevel.ERROR,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "2.4.4 Link Purpose",
        message: `Link has no text content: ${href}`,
        recommendation: "Provide descriptive link text that indicates the purpose of the link"
      };
    }

    const genericLinkText = [
      "click here",
      "read more",
      "learn more",
      "more",
      "here",
      "link",
      "go",
      "visit"
    ];

    if (genericLinkText.includes(text.toLowerCase())) {
      return {
        id: "link-generic-text",
        type: "links",
        severity: SeverityLevel.WARNING,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "2.4.4 Link Purpose",
        message: `Link has generic text: "${text}"`,
        recommendation: "Use descriptive link text that indicates where the link goes or what it does"
      };
    }

    return null;
  }

  static validateFormLabels(input: any): AccessibilityIssue | null {
    const id = input.getAttribute?.("id");
    if (!id) {
      return {
        id: "form-no-id",
        type: "forms",
        severity: SeverityLevel.ERROR,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "1.3.1 Info and Relationships",
        message: "Form input has no id attribute",
        recommendation: "Add unique id to form inputs for proper label association"
      };
    }

    // Parent should look for associated label
    return null;
  }
}

export class KeyboardValidator {
  /**
   * Validates keyboard accessibility
   */
  static validateFocusableElement(element: any): AccessibilityIssue | null {
    const tabindex = element.getAttribute?.("tabindex");
    if (tabindex && parseInt(tabindex) > 0) {
      return {
        id: "tabindex-positive",
        type: "keyboard",
        severity: SeverityLevel.WARNING,
        wcagLevel: WCAGLevel.A,
        wcagCriteria: "2.4.3 Focus Order",
        message: `Positive tabindex value found: tabindex="${tabindex}"`,
        recommendation: "Avoid positive tabindex values; rely on source order instead",
        code: element.tagName
      };
    }

    return null;
  }

  static validateInteractiveElements(element: any): AccessibilityIssue | null {
    const tag = element.tagName?.toLowerCase();
    const role = element.getAttribute?.("role");

    // Check if div/span is used as button without proper attributes
    if ((tag === "div" || tag === "span") && (role === "button" || element.onclick)) {
      const hasKeyHandler =
        element.getAttribute?.("onkeydown") || element.getAttribute?.("onkeypress");

      if (!hasKeyHandler) {
        return {
          id: "interactive-div-no-keyboard",
          type: "keyboard",
          severity: SeverityLevel.ERROR,
          wcagLevel: WCAGLevel.A,
          wcagCriteria: "2.1.1 Keyboard",
          message: `${tag} element used as button without keyboard support`,
          recommendation: "Use native <button> elements or add keyboard event handlers"
        };
      }
    }

    return null;
  }
}
