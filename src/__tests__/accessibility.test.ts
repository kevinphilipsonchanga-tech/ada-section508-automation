import { analyzeHTML } from "../src/index";
import { SeverityLevel, WCAGLevel } from "../src/types";

describe("Accessibility Framework Tests", () => {
  describe("Contrast Validation", () => {
    test("should detect low color contrast", () => {
      const html = `
        <html>
          <body>
            <p style="color: #999999; background-color: #ffffff;">Low contrast text</p>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.type === "contrast")).toBe(true);
    });
  });

  describe("Alt Text Validation", () => {
    test("should detect missing alt text on images", () => {
      const html = `
        <html>
          <body>
            <img src="image.jpg" />
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.type === "alt-text")).toBe(true);
    });

    test("should accept meaningful alt text", () => {
      const html = `
        <html>
          <body>
            <img src="image.jpg" alt="A beautiful sunset over the ocean" />
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      const altIssues = result.issues.filter(i => i.id === "alt-text-missing");
      expect(altIssues.length).toBe(0);
    });
  });

  describe("Form Accessibility", () => {
    test("should detect missing form labels", () => {
      const html = `
        <html>
          <body>
            <form>
              <input type="text" />
            </form>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.type === "forms")).toBe(true);
    });

    test("should accept properly labeled forms", () => {
      const html = `
        <html>
          <body>
            <form>
              <label for="name">Name:</label>
              <input type="text" id="name" />
            </form>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      const formIssues = result.issues.filter(i => i.id === "form-no-label");
      expect(formIssues.length).toBe(0);
    });
  });

  describe("Heading Structure", () => {
    test("should detect missing headings", () => {
      const html = `
        <html>
          <body>
            <p>Content without headings</p>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.id === "no-headings")).toBe(true);
    });

    test("should detect improper heading sequence", () => {
      const html = `
        <html>
          <body>
            <h1>Title</h1>
            <h3>Section</h3>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.id === "heading-level-skip")).toBe(true);
    });

    test("should accept proper heading structure", () => {
      const html = `
        <html>
          <body>
            <h1>Title</h1>
            <h2>Section 1</h2>
            <h3>Subsection</h3>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      const headingIssues = result.issues.filter(
        i => i.id === "heading-level-skip" || i.id === "no-headings"
      );
      expect(headingIssues.length).toBe(0);
    });
  });

  describe("Link Accessibility", () => {
    test("should detect missing link text", () => {
      const html = `
        <html>
          <body>
            <a href="/page"></a>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.id === "link-no-text")).toBe(true);
    });

    test("should detect generic link text", () => {
      const html = `
        <html>
          <body>
            <a href="/page">Click here</a>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.id === "link-generic-text")).toBe(true);
    });

    test("should accept descriptive link text", () => {
      const html = `
        <html>
          <body>
            <a href="/about">Learn more about our company</a>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      const linkIssues = result.issues.filter(i => i.id === "link-generic-text");
      expect(linkIssues.length).toBe(0);
    });
  });

  describe("Keyboard Accessibility", () => {
    test("should detect positive tabindex", () => {
      const html = `
        <html>
          <body>
            <button tabindex="5">Click me</button>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.id === "positive-tabindex")).toBe(true);
    });

    test("should detect clickable non-semantic elements", () => {
      const html = `
        <html>
          <body>
            <div onclick="alert('hello')">Click me</div>
          </body>
        </html>
      `;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.id === "clickable-non-semantic")).toBe(true);
    });
  });

  describe("Language Declaration", () => {
    test("should detect missing language attribute", () => {
      const html = `<html><body><p>Content</p></body></html>`;
      const result = analyzeHTML(html);
      expect(result.issues.some(i => i.id === "page-language-missing")).toBe(true);
    });

    test("should accept language attribute", () => {
      const html = `<html lang="en"><body><p>Content</p></body></html>`;
      const result = analyzeHTML(html);
      const langIssues = result.issues.filter(i => i.id === "page-language-missing");
      expect(langIssues.length).toBe(0);
    });
  });

  describe("Score Calculation", () => {
    test("should calculate accessibility score", () => {
      const html = `<html lang="en"><body><h1>Test</h1></body></html>`;
      const result = analyzeHTML(html);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });
  });
});
