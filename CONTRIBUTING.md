# Contributing to Zen Clock Workshop

Thank you for your interest in contributing! This guide will walk you through the process of making contributions to this project.

## Table of Contents

- [Before You Start](#before-you-start)
- [Step-by-Step Workflow](#step-by-step-workflow)
- [Conventional Commits Guide](#conventional-commits-guide)
- [Code Style Rules](#code-style-rules)
- [Testing Requirements](#testing-requirements)
- [Common Mistakes to Avoid](#common-mistakes-to-avoid)
- [How to Get Help](#how-to-get-help)

## Before You Start

1. Read the [README.md](README.md) to understand the project
2. Check existing issues to find something you'd like to work on
3. Look for issues labeled `good-first-issue` if you're new to open source
4. Make sure you have a GitHub account

## Step-by-Step Workflow

### 1. Fork the Repository

1. Navigate to the repository on GitHub
2. Click the "Fork" button in the top-right corner
3. Select your GitHub account as the destination

### 2. Clone Your Fork

```bash
git clone https://github.com/YOUR-USERNAME/zen-clock-workshop.git
cd zen-clock-workshop
```

### 3. Create a Feature Branch

```bash
git checkout -b fix/issue-number-short-description
# or
git checkout -b feat/issue-number-short-description
# or
git checkout -b docs/issue-number-short-description
```

Branch naming conventions:
- `fix/` - Bug fixes
- `feat/` - New features
- `docs/` - Documentation changes
- `test/` - Test additions/modifications
- `refactor/` - Code refactoring

### 4. Make Your Changes

1. Open the project in your preferred editor
2. Make the necessary changes to fix the issue
3. Test your changes locally by opening `index.html` in a browser
4. Run the test suite if applicable

### 5. Commit Your Changes

Follow the [Conventional Commits](#conventional-commits-guide) specification:

```bash
git add .
git commit -m "type(scope): brief description"
```

### 6. Push to Your Fork

```bash
git push origin your-branch-name
```

### 7. Create a Pull Request

1. Navigate to your fork on GitHub
2. Click "Compare & pull request"
3. Fill out the PR template completely
4. Reference the issue you're fixing (e.g., "Fixes #123")
5. Submit the PR

## Conventional Commits Guide

All commit messages must follow this format:

```
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

### Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(clock): add 12-hour time format option` |
| `fix` | Bug fix | `fix(timer): correct countdown pause behavior` |
| `docs` | Documentation | `docs: update installation instructions` |
| `test` | Adding/modifying tests | `test(utils): add tests for formatTime function` |
| `refactor` | Code refactoring | `refactor(storage): simplify error handling` |
| `style` | Code style (formatting) | `style: fix indentation in CSS` |
| `perf` | Performance improvement | `perf(clock): reduce reflow on tick` |
| `chore` | Maintenance tasks | `chore: update biome configuration` |

### Scopes

Use appropriate scopes based on the area being changed:
- `clock` - Clock functionality
- `breathing` - Breathing exercise module
- `timer` - Timer/stopwatch module
- `settings` - Settings management
- `storage` - localStorage wrapper
- `utils` - Utility functions
- `css` - Styles
- `html` - HTML structure
- `test` - Test files
- `ci` - CI/CD configuration

### Examples

```
fix(timer): resolve timer drift on inactive tabs

The timer was losing accuracy when browser tabs were inactive
due to setInterval throttling. Fixed by using performance.now()
for drift correction.

Fixes #15
```

```
feat(breathing): add visual feedback for phase transitions

Added smooth CSS transitions for the breathing circle during
phase changes. Users can now see a more fluid animation
between inhale, hold, and exhale phases.

Closes #22
```

## Code Style Rules

### JavaScript

- Use ES6+ syntax (const/let, arrow functions, template literals)
- Use ES modules (import/export)
- Prefer async/await over Promise chains
- Document complex functions with JSDoc comments
- Keep functions small and focused
- Use meaningful variable names

```javascript
// Good
const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [hrs, mins, secs].map(n => n.toString().padStart(2, '0')).join(':');
};

// Avoid
function formatTime(s) {
    var h = Math.floor(s/3600);
    var m = Math.floor((s%3600)/60);
    var se = s%60;
    return h+':'+m+':'+se;
}
```

### CSS

- Use native CSS nesting
- Use CSS custom properties (variables)
- Follow BEM-like naming for complex components
- Ensure color contrast meets WCAG AA standards
- Include reduced-motion media query

```css
.clock-container {
    display: flex;
    
    & .clock-face {
        background: var(--surface);
        
        & .clock-hand {
            position: absolute;
        }
    }
}

@media (prefers-reduced-motion: reduce) {
    .breathing-circle {
        transition: none;
    }
}
```

### HTML

- Use semantic elements (header, main, section, nav)
- Include ARIA attributes for accessibility
- Add appropriate labels for form inputs
- Use type="module" for ES module scripts

```html
<nav class="nav-tabs" role="navigation" aria-label="Main navigation">
    <button class="tab-btn active" 
            data-tab="clock" 
            aria-selected="true" 
            role="tab">
        Clock
    </button>
</nav>
```

## Testing Requirements

### Running Tests

1. Open `tests/index.html` in a browser
2. Click "Run Tests"
3. Verify all tests pass before submitting PR

### Writing Tests

When adding new functionality, include tests:

```javascript
describe('New Feature', () => {
    it('should do something specific', () => {
        const result = newFunction('input');
        expect(result).toBe('expected output');
    });
    
    it('should handle edge cases', () => {
        expect(() => newFunction(null)).toThrow();
    });
});
```

### Test Categories

- Unit tests: Test individual functions
- Integration tests: Test component interactions
- Accessibility tests: Manual testing for WCAG compliance

## Common Mistakes to Avoid

1. **Not referencing issues**: Always reference the issue number in your PR
2. **Vague commit messages**: Use descriptive, specific messages
3. **Missing tests**: Add tests for new functionality
4. **Ignoring accessibility**: Test with keyboard navigation
5. **Hardcoding values**: Use constants and configuration
6. **Not testing locally**: Always test changes before submitting
7. **Large PRs**: Keep PRs focused on a single issue
8. **Ignoring linter warnings**: Run the linter and fix issues

## How to Get Help

- **Check the Issues**: Look for similar issues or discussions
- **Read the Code**: Often the code has comments explaining behavior
- **Ask in the PR**: Maintainers are happy to help clarify
- **Use GitHub Copilot**: The repository supports github.dev for in-browser editing

## Pull Request Template

Your PR should include:

1. **Summary**: What changes were made and why
2. **Related Issue**: Reference the issue being fixed
3. **Testing**: How the changes were tested
4. **Screenshots**: If applicable, show visual changes
5. **Checklist**: Verify all requirements met

See `.github/PULL_REQUEST_TEMPLATE.md` for the full template.

## Need More Help?

- [GitHub Docs - Contributing to projects](https://docs.github.com/en/get-started/quickstart/contributing-to-projects)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [MDN Web Docs](https://developer.mozilla.org/)