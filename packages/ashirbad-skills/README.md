# @ashirbad/skills

[![npm version](https://img.shields.io/npm/v/@ashirbad/skills.svg)](https://www.npmjs.com/package/@ashirbad/skills)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-blue.svg)](https://nodejs.org)

> **Universal AI Skills CLI** — Discover, install, update, and audit modular AI coding agent skills across any editor or agent environment.

---

## 🚀 Quick Start

```bash
npx @ashirbad/skills install
```

Or install globally:

```bash
npm install -g @ashirbad/skills
ashirbad-skills --help
```

---

## 📦 Commands

| Command | Description |
|---|---|
| `install [skill]` | Install skills into the workspace (interactive or by name) |
| `install --all` | Install all available skills at once |
| `uninstall [skill]` | Remove one or more installed skills |
| `update` | Re-sync all installed skills to their latest definitions |
| `list` | List every skill currently installed in this workspace |
| `search <keyword>` | Search the built-in skill registry by name, category, or description |
| `doctor` | Diagnose workspace health and verify skill file integrity |

---

## 🧠 What are AI Skills?

AI Skills are portable, markdown-based instruction sets that extend AI coding assistants (Claude Code, Cursor, Windsurf, Cline, Continue, and others). Each skill:

- Has a **YAML frontmatter** defining when it activates (file-based triggers).
- Contains an **instructional body** with engineering protocols and best practices.
- Is installed into your project's config directories (`.agents/skills/`, `.cursor/rules/`, `.clinerules`, etc.) automatically.

---

## 🗃️ Available Skill Categories

`frontend` · `backend` · `database` · `authentication` · `cloud` · `ai` · `agents` · `mcp` · `frameworks` · `mobile` · `devops` · `testing` · `security` · `deployment` · `architecture` · `performance` · `design` · `productivity` · `languages` · `apis` · `cms` · `state-management` · `ui-libraries` · `animations`

---

## 🖥️ Supported Environments

The CLI automatically detects and syncs skills to:

| Editor / Agent | Config Path |
|---|---|
| Cursor | `.cursor/rules/` |
| Claude Code | `.claudeproj/rules/` |
| VS Code | `.vscode/rules/` |
| Continue | `.continue/rules/` |
| Windsurf | `.windsurfrules` |
| Cline / Roo Code | `.clinerules` |
| Core (fallback) | `.agents/skills/` |

---

## 💡 Examples

```bash
# Search for React-related skills
ashirbad-skills search react

# Install a single skill by name
ashirbad-skills install react-rendering

# Install all skills at once
ashirbad-skills install --all

# Check workspace health
ashirbad-skills doctor

# List installed skills
ashirbad-skills list

# Update all installed skills
ashirbad-skills update

# Uninstall a skill
ashirbad-skills uninstall react-rendering
```

---

## 🔗 Links

- **Registry**: [github.com/ashirbadmandhata/agent-skills](https://github.com/ashirbadmandhata/agent-skills)
- **Issues**: [github.com/ashirbadmandhata/agent-skills/issues](https://github.com/ashirbadmandhata/agent-skills/issues)
- **npm**: [npmjs.com/package/@ashirbad/skills](https://www.npmjs.com/package/@ashirbad/skills)

---

## 📄 License

MIT © [Ashirbad Mandhata](https://github.com/ashirbadmandhata)
