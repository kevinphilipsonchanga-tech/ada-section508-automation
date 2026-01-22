// Core accessibility test result types and enums
export enum SeverityLevel {
  ERROR = "error",
  WARNING = "warning",
  INFO = "info",
  SUCCESS = "success"
}

export enum WCAGLevel {
  A = "A",
  AA = "AA",
  AAA = "AAA"
}

export interface AccessibilityIssue {
  id: string;
  type: string;
  severity: SeverityLevel;
  wcagLevel: WCAGLevel;
  wcagCriteria: string;
  message: string;
  element?: string;
  selector?: string;
  line?: number;
  column?: number;
  recommendation: string;
  code?: string;
}

export interface TestResult {
  url: string;
  timestamp: Date;
  pageTitle: string;
  issues: AccessibilityIssue[];
  summary: {
    total: number;
    errors: number;
    warnings: number;
    info: number;
    success: number;
  };
  performanceMetrics?: {
    loadTime: number;
    totalElements: number;
    accessibleElements: number;
  };
  score: number; // 0-100
}

export interface FrameworkOptions {
  url?: string;
  html?: string;
  wcagLevel?: WCAGLevel;
  timeout?: number;
  headless?: boolean;
  includePerformance?: boolean;
  ignoredElements?: string[];
}

export interface DetailedReport {
  results: TestResult;
  detailedIssues: {
    contrast: AccessibilityIssue[];
    altText: AccessibilityIssue[];
    aria: AccessibilityIssue[];
    keyboard: AccessibilityIssue[];
    semantic: AccessibilityIssue[];
    forms: AccessibilityIssue[];
    headings: AccessibilityIssue[];
    focus: AccessibilityIssue[];
    links: AccessibilityIssue[];
    other: AccessibilityIssue[];
  };
}
