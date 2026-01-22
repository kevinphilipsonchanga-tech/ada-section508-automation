# Contributing to ADA Section 508 Accessibility Framework

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please be respectful and inclusive in all interactions. We're committed to providing a harassment-free experience for everyone.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/ada-section508-automation.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Install dependencies: `npm install`

## Development Workflow

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Test CLI locally
npm run dev -- https://example.com
```

## Making Changes

1. **Follow TypeScript best practices**
   - Use strict mode
   - Provide proper type definitions
   - Avoid `any` type

2. **Write tests for new features**
   - Add tests in `src/__tests__/`
   - Aim for >80% code coverage
   - Test edge cases

3. **Update documentation**
   - Update README.md if adding features
   - Add JSDoc comments to functions
   - Update type definitions

4. **Code style**
   - Use 2-space indentation
   - Use single quotes for strings
   - Add meaningful commit messages

## Submitting Changes

1. Push to your fork
2. Create a Pull Request with:
   - Clear description of changes
   - References to related issues
   - Screenshots/examples if applicable
   - Test results

3. Wait for review and address feedback
4. Once approved, your PR will be merged

## Adding New Validators

To add a new accessibility check:

1. Create a new validator function in `src/validators/index.ts`
2. Follow the pattern of existing validators
3. Add comprehensive tests
4. Update documentation with the new check

Example:

```typescript
static validateMyFeature(element: any): AccessibilityIssue | null {
  // Your validation logic
  if (issue) {
    return {
      id: "feature-id",
      type: "feature-type",
      severity: SeverityLevel.ERROR,
      wcagLevel: WCAGLevel.A,
      wcagCriteria: "1.2.3 Criteria Name",
      message: "Description of the issue",
      recommendation: "How to fix it"
    };
  }
  return null;
}
```

## Reporting Bugs

If you find a bug, please create an issue with:

1. **Title**: Clear, descriptive title
2. **Description**: What did you expect vs what happened?
3. **Reproduction steps**: How to reproduce the issue
4. **Environment**: Node version, OS, browser (if applicable)
5. **Screenshots/logs**: Any relevant output

## Suggesting Enhancements

Have an idea for improvement? Create an issue with:

1. **Title**: Feature request: ...
2. **Description**: What would this feature do?
3. **Motivation**: Why is this useful?
4. **Example**: How would it be used?

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to open an issue or discussion for any questions!

Thank you for contributing! 🎉
