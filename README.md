# Zen Clock Workshop

A beautiful, aesthetic clock and breathing exercise application for mindfulness and focus. This repository serves as a hands-on learning platform for developers of all skill levels to practice open source contributions.

**Note: This is an educational repository with intentionally seeded bugs and incomplete features for learning purposes.**

## Features

- **Analog & Digital Clock**: Real-time clock with timezone support
- **Breathing Exercises**: Guided breathing patterns (4-7-8, Box Breathing, Custom)
- **Timer/Stopwatch**: Full-featured timer with countdown and lap functionality
- **Settings Panel**: Customizable themes, fonts, and preferences
- **Local Storage**: Persistent settings across sessions
- **Accessibility**: Keyboard navigation, ARIA labels, reduced motion support

## Learning Objectives

By contributing to this project, you will learn:

- DOM manipulation with vanilla JavaScript
- ES6+ modules and modern JavaScript patterns
- CSS animations and native CSS nesting
- Event handling and state management
- localStorage API and data persistence
- Accessibility best practices (WCAG)
- Git workflow and GitHub collaboration
- Testing and code quality

## Quick Start

### Standard Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/anxkhn/zen-clock-workshop.git
   cd zen-clock-workshop
   ```

2. Open the application:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Or using Node.js
   npx serve .
   
   # Or simply open index.html in your browser
   open index.html
   ```

3. Navigate to `http://localhost:8000` (if using a server)

### Using github.dev

1. Press `.` (period) while viewing this repository on GitHub
2. This opens the web-based VS Code editor
3. Make changes directly in the browser
4. Commit and create PRs from the editor

## Project Structure

```
zen-clock-workshop/
├── index.html              # Main application entry point
├── src/
│   ├── css/
│   │   └── styles.css      # All styles with native CSS nesting
│   └── js/
│       ├── app.js          # Main application orchestrator
│       ├── clock.js        # Clock functionality
│       ├── breathing.js    # Breathing exercise module
│       ├── timer.js        # Timer/stopwatch module
│       ├── settings.js     # Settings management
│       ├── storage.js      # localStorage wrapper
│       └── utils.js        # Utility functions and constants
├── tests/
│   ├── index.html          # Test runner HTML
│   ├── test-runner.js      # Custom test framework
│   ├── utils.test.js       # Utility function tests
│   └── storage.test.js     # Storage module tests
├── .github/
│   ├── workflows/          # GitHub Actions
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/
├── README.md
├── CONTRIBUTING.md
├── LICENSE
└── package.json            # Development dependencies only
```

## Running Tests

1. Open `tests/index.html` in your browser, or
2. Serve the project and navigate to `/tests/`

```bash
python -m http.server 8000
# Open http://localhost:8000/tests/
```

## Issue Labels Guide

| Label | Color | Description | Estimated Time |
|-------|-------|-------------|----------------|
| `good-first-issue` | Purple | Good for newcomers | 15-30 min |
| `intermediate` | Yellow | Moderate difficulty | 1-2 hours |
| `advanced` | Orange | Complex challenge | 3-6 hours |
| `bug` | Red | Something isn't working | Varies |
| `documentation` | Blue | Improvements to docs | Varies |
| `tests` | Cyan | Related to testing | Varies |
| `enhancement` | Cyan | New feature or request | Varies |
| `security` | Red | Security vulnerability | Varies |
| `performance` | Yellow | Performance optimization | Varies |
| `refactoring` | Yellow | Code quality improvements | Varies |
| `ci-cd` | Gray | CI/CD pipeline issues | Varies |

## Technology Stack

- **HTML5**: Semantic markup, accessibility features
- **CSS3**: Native nesting, custom properties, animations
- **ES6+ JavaScript**: Modules, classes, async/await
- **No Build Tools**: Runs directly in modern browsers
- **No Runtime Dependencies**: Pure vanilla implementation

## Browser Support

- Chrome 88+
- Firefox 78+
- Safari 14+
- Edge 88+

## Development Tools (Optional)

This project uses [Biome](https://biomejs.dev/) for linting and formatting:

```bash
# Install Biome
npm install

# Run linter
npx @biomejs/biome check --write .

# Run formatter
npx @biomejs/biome format --write .
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed contribution guidelines.

## License

MIT License - see [LICENSE](LICENSE) for details.