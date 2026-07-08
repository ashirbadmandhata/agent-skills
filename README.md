# 🛠️ AI Skills Registry

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![CI Status](https://github.com/your-username/ai-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/ai-skills/actions/workflows/ci.yml)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-blue.svg)](https://nodejs.org)

An open-source, production-ready registry of installable AI Agent Skills. Built for modern AI coding assistants (like Claude Code, Cursor, Windsurf, Cline, and others), these skills introduce software engineering discipline, structured methodologies, and specialized domain knowledge directly into your AI workflows.

Unlike general prompts, **AI Skills** are version-controlled, modular capabilities loaded dynamically based on file frontmatter.

---

## 📖 Table of Contents
1. [What are AI Skills?](#-what-are-ai-skills)
2. [Ecosystem & Setup](#-ecosystem--setup)
3. [Repository Structure](#-repository-structure)
4. [Skill Categories](#-skill-categories)
5. [How to Use & Install](#-how-to-use--install)
6. [Creating a New Skill](#-creating-a-new-skill)
7. [Validation & CI/CD](#-validation--cicd)
8. [Contributing](#-contributing)
9. [License](#-license)

---

## 🧠 What are AI Skills?

AI Skills are portable, markdown-based instructions coupled with optional scripts, resources, or references that extend your AI coding assistant. Each skill is defined by a `SKILL.md` entry point file.

When loaded into an agent:
- **YAML Frontmatter** defines when the skill is active (triggers) and its metadata.
- **Instructional Body** defines constraints, operational protocols, and best practices.
- **Accompanying Scripts** allow the agent to execute automation tasks directly inside your workspace.

---

## ⚙️ Ecosystem & Setup

These skills comply with the open **Agent Skills specification** (e.g., supported by `npx skills` or Vercel Labs). When you install a skill, the CLI downloads or links the skill into your project's configuration directory (such as `.agents/skills/` or `.claude/skills/`).

### Quick Installation
You can install any skill directly from this repository by running:
```bash
npx skills@latest add <github-username>/<repo-name>/skills/<category>/<skill-name>
```

---

## 📂 Repository Structure

The repository is organized to scale seamlessly as more skills are added across various engineering domains:

```text
├── .github/                  # GitHub Workflows & Templates
│   ├── workflows/
│   │   └── ci.yml            # CI validation workflow
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md
│       └── feature_request.md
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/                     # Architectural and usage guides
│   ├── architecture.md       # Skill engine and context design
│   └── installation.md       # In-depth setup instructions
├── scripts/                  # Development & verification tools
│   └── validate-skills.js    # Local skill format validation script
├── skills/                   # Domain-categorized skill directories
│   ├── frontend/             # Frameworks, styling, and client-side logic
│   ├── backend/              # Servers, APIs, and business logic
│   ├── database/             # Query optimization, migrations, and schemas
│   ├── ...                   # (See list below)
├── CHANGELOG.md              # Version history tracking
├── CODE_OF_CONDUCT.md        # Community guidelines
├── CONTRIBUTING.md           # Guidelines for authors
├── LICENSE                   # MIT License
└── package.json              # Project manifest and development scripts
```

---

## 🗃️ Skill Categories

Our collection covers 24 specialized categories:

| Category | Description |
| :--- | :--- |
| **`frontend`** | Client-side scripting, build tools, performance, and responsive layouts. |
| **`backend`** | Server-side development, caching strategies, background workers, and systems. |
| **`database`** | Relational/non-relational design, indexing, migrations, and query tuning. |
| **`authentication`**| OAuth, JWT, session management, RBAC, and single-sign-on (SSO) systems. |
| **`cloud`** | Serverless, Infrastructure as Code, resource optimization, and cloud providers. |
| **`ai`** | Prompt engineering, LLM integration patterns, vector embeddings, and RAG. |
| **`agents`** | Autonomous loops, agentic planning, memory compression, and tool utilization. |
| **`mcp`** | Model Context Protocol servers, tool registration, and custom resource hosting. |
| **`frameworks`** | Setup, routing, and conventions for Next.js, React, Svelte, Vue, NestJS, etc. |
| **`mobile`** | Cross-platform development, native APIs, bundle optimization, and offline sync. |
| **`devops`** | CI/CD pipelines, containerization, orchestration, and environment configuration. |
| **`testing`** | Unit testing, E2E validation, mock frameworks, and test-driven development (TDD). |
| **`security`** | Threat modeling, encryption, secret management, and compliance checks (OWASP). |
| **`deployment`** | Deployment strategies (Blue/Green, Canary), CDN setup, and edge routing. |
| **`architecture`** | Design patterns, microservices, domain-driven design, and clean architecture. |
| **`performance`** | Profiling, assets optimization, memory management, and network bottlenecks. |
| **`design`** | UX/UI systems, design tokens, color theory, accessibility, and layouts. |
| **`productivity`** | IDE shortcuts, shell scripts, formatting utilities, and task automation. |
| **`languages`** | Type-safety, syntax features, compile targets, and runtime optimizations. |
| **`apis`** | REST, GraphQL, gRPC, schema definitions (OpenAPI), and webhooks. |
| **`cms`** | Headless Content Management Systems, API integration, and static generation. |
| **`state-management`**| Global state systems, reactive data binding, client caching, and state machines. |
| **`ui-libraries`** | Component libraries, accessibility standards (WAI-ARIA), and component design. |
| **`animations`** | Transition libraries, micro-interactions, CSS animations, and SVG morphing. |

---

## 💻 How to Use & Install

### 1. Project Level Setup
Install the skills management manifest in your target repository:
```bash
npx skills@latest init
```

### 2. Adding a Specific Skill
To add a specific skill (e.g. a Next.js optimization skill under `frameworks`), run:
```bash
npx skills@latest add <github-username>/<repo-name>/skills/frameworks/nextjs-optimization
```

### 3. Agent Recognition
Once added, your AI agent (like Claude Code) will discover the skill under the local `.agents/skills` directory, recognizing it dynamically when working on related files.

---

## 🛠️ Creating a New Skill

1. Fork this repository.
2. Select your target category under the `skills/` folder.
3. Create a subfolder for your skill: `skills/<category>/your-skill-name/`.
4. Inside, create a `SKILL.md` containing YAML frontmatter:
   ```markdown
   ---
   name: your-skill-name
   description: Briefly explain what this skill does
   triggers:
     - match: "**/*.js"
     - match: "package.json"
   ---
   
   # Your Skill Guidelines
   
   Define the protocols, design preferences, or command scripts the agent should use here.
   ```
5. Run the local validator to make sure the structure is correct:
   ```bash
   npm run validate
   ```

---

## 🧪 Validation & CI/CD

To keep the repository production-ready, we run static analysis on all skill submissions. The `.github/workflows/ci.yml` pipeline automatically runs:
- Formatter validation (`prettier`)
- Javascript style linting (`eslint`)
- Frontmatter format validation (`scripts/validate-skills.js`)

You can run these locally before creating a Pull Request:
```bash
npm install
npm run lint
npm run validate
```

---

## 🤝 Contributing

Contributions are what make the open-source community an amazing place to learn, inspire, and create. Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests to us.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
