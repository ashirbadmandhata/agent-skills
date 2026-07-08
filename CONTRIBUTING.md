# Contributing to AI Skills Registry

Thank you for your interest in contributing to the AI Skills Registry! We want to make it easy and rewarding to add new skills to this registry. By contributing, you help developers worldwide leverage specialized agent workflows and bring software engineering discipline to AI systems.

---

## 📖 Table of Contents
1. [Code of Conduct](#-code-of-conduct)
2. [How Can I Contribute?](#-how-can-i-contribute)
3. [Skill Structure & Format](#-skill-structure--format)
4. [Development Environment Setup](#-development-environment-setup)
5. [Pull Request Process](#-pull-request-process)
6. [Commit Style Guide](#-commit-style-guide)

---

## 🤝 Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). Please report any unacceptable behavior to the project maintainers.

---

## 💡 How Can I Contribute?

### Reporting Bugs or Requesting Features
- Search existing issues to verify your issue or suggestion has not already been addressed.
- Use our [Issue Templates](.github/ISSUE_TEMPLATE) to submit reports or suggestions.

### Adding New Skills
We welcome new skills in any of the 24 categories! To add a skill:
1. Choose an appropriate category under `skills/`.
2. Keep the skill focused and modular (e.g., instead of a generic "JavaScript Skill", create "javascript-performance" or "typescript-clean-code").
3. Adhere to the formatting guidelines below.

---

## 🛠️ Skill Structure & Format

Every skill must reside in its own subfolder and contain a `SKILL.md` file as its entry point.

### Folder Layout
```text
skills/
└── <category>/
    └── <skill-name>/
        ├── SKILL.md                 # Entry point (Required)
        ├── scripts/                 # Optional automation scripts
        │   └── setup.sh
        ├── resources/               # Optional static assets/images
        └── examples/                # Optional code samples
```

### `SKILL.md` Template
The entry point file MUST start with valid YAML frontmatter, enclosed in triple-dashes `---`.

```markdown
---
name: string-matching-id
description: A short 1-sentence explanation of what this skill does.
triggers:
  - match: "**/file-pattern.js"
  - match: "another-file.json"
---

# Skill Title

## Objective
Define the main goal or scope of this skill.

## Guidelines
List clear, actionable rules for the AI coding agent:
- Point 1: Specific instruction or design preference.
- Point 2: Code structure constraints.

## Example Usage
```javascript
// Show a brief, before/after or correct vs incorrect usage example.
```
```

#### YAML Frontmatter Fields:
- **`name`** (Required): The unique ID of the skill. Must be kebab-cased (e.g., `react-performance`).
- **`description`** (Required): A concise description of the skill, used by agents for discovery.
- **`triggers`** (Required): An array of file match glob rules that instruct the agent to activate this skill when working on matching files.

---

## ⚙️ Development Environment Setup

To run validation checks locally before committing:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/ai-skills.git
   cd ai-skills
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run Linting & Validation:**
   ```bash
   # Run prettier formatter check
   npm run format

   # Run ESLint check
   npm run lint

   # Run custom skill validation script
   npm run validate
   ```

Our custom validator (`scripts/validate-skills.js`) will scan the `skills/` directory and ensure all `SKILL.md` files are properly formatted and contain valid frontmatter.

---

## 🚀 Pull Request Process

1. Create a new branch from `main` (e.g., `feature/add-react-testing-skill`).
2. Add your skill and any supporting scripts or examples.
3. Verify that your additions pass local validation: `npm run validate`.
4. Commit your changes (using the [Commit Style Guide](#-commit-style-guide)).
5. Push to your fork and submit a Pull Request.
6. A maintainer will review your skill and merge it if it meets our production-ready quality standards.

---

## 📝 Commit Style Guide

We follow the **Conventional Commits** specification. This ensures a clean git history and automated changelog generation.

### Commit Formats:
- **`feat(skills): add nextjs-seo skill`** (for new skills)
- **`fix(skills): correct typos in node-security triggers`** (for fixing issues/bugs in skills)
- **`docs(readme): update installation instructions`** (for documentation improvements)
- **`chore(ci): update github actions dependencies`** (for maintainance or script changes)

Each commit message should be concise, lowercase, and describe exactly what changed.
