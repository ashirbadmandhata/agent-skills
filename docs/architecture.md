# AI Skill Engine Architecture

This document describes the architectural framework, lifecycle, and format conventions used to construct and execute AI Skills.

---

## 🛠️ The Core Concept

AI Skills are structured, version-controlled markdown capabilities containing prompt contexts, constraints, and validation rules that agents download into local project directories. 

Unlike generic prompt templates, the skill system is **context-aware**. AI agents load them dynamically during editing sessions by matching active files against the skill's defined triggers.

```mermaid
graph TD
    A[Developer opens file] --> B[AI Agent reads file path]
    B --> C[Agent scans .agents/skills/ for matching triggers]
    C --> D{Is matching skill found?}
    D -- Yes --> E[Agent parses SKILL.md]
    D -- No --> F[Agent falls back to global prompts]
    E --> G[Agent injects Frontmatter metadata]
    G --> H[Agent appends Skill instructions to active system prompt]
    H --> I[AI executes tasks with skill-defined discipline]
```

---

## 📄 Anatomy of a Skill Directory

A production-ready skill is organized as a self-contained module:

```text
skills/<category>/<skill-name>/
├── SKILL.md                 # Entry point with instructions and frontmatter
├── scripts/                 # Optional utility scripts used by the skill
│   └── format-log.js
├── resources/               # Optional static files or reference templates
│   └── eslint-rules.json
└── examples/                # Code snippets showing correct/incorrect usage
    ├── good.ts
    └── bad.ts
```

### 1. The Entry Point: `SKILL.md`
Every skill has a single entry point named `SKILL.md`. It must contain:
- **YAML Frontmatter**: Metadata that controls how/when the skill is matched by the agent.
- **Instructional Body**: Human-readable and agent-interpretable guidelines written in markdown.

### 2. Matching Triggers
The `triggers` property determines when a skill is active. Glob patterns are evaluated against the current workspace file:
- `**/*.ts` matches all TypeScript files.
- `package.json` matches project setup files.
- `src/components/**/*` targets frontend UI components specifically.

---

## 🔄 Lifecycle of a Skill

```text
  [ 1. Discovery ] ──> [ 2. Installation ] ──> [ 3. Execution ]
  Find on skills.sh      npx skills add          Agent matches trigger
  or in registry         to local directory      & applies directives
```

1. **Discovery**: The user browses the public registry, identifying a skill that addresses a specific need (e.g. performance optimization).
2. **Installation**: The developer runs `npx skills add <repository-path>`. The CLI fetches the repository, validates its structure, and saves the matching category folder inside `.agents/skills/<skill-name>`.
3. **Execution**: When the developer initiates a task, the AI agent checks the active workspace context, reads the installed skill triggers, loads the matching guidelines, and adapts its coding decisions accordingly.
