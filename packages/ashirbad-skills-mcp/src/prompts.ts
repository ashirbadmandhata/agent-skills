import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { SkillIndexer } from './indexer.js';

const SKILL_TEMPLATE = `---
name: your-skill-name
description: A concise one-line explanation of what this skill does.
triggers:
  - match: "**/*.ts"
  - match: "src/**/*"
---

# Skill Title

## 🎯 Objectives
Describe the primary goal or scope of this skill in 1-2 sentences.

## 🛠️ Guidelines
Define clear, actionable rules for the AI coding agent:
- **Rule 1:** Specific instruction or design preference.
- **Rule 2:** Code structure constraints.
- **Rule 3:** Naming conventions.

## ⚠️ Anti-patterns
List things the agent should explicitly avoid:
- Avoid doing X because Y.

## 📚 Examples
\`\`\`typescript
// ✅ Correct usage
const example = doThingCorrectly();

// ❌ Incorrect usage
const bad = doThingWrong();
\`\`\`
`;

const CONTRIBUTING_EXCERPT = `## How to Contribute a New Skill

1. **Choose a category** from the \`skills/\` directory that best fits your skill.
2. **Create a subfolder**: \`skills/<category>/your-skill-name/\`
3. **Add a \`SKILL.md\`** with valid YAML frontmatter (required: \`name\`, \`description\`, \`triggers\`).
4. **Run validation**: \`npm run validate\` from the repository root.
5. **Submit a PR** using the PR template.

### Required Frontmatter Fields
- \`name\`: kebab-cased unique identifier (e.g. \`react-rendering\`)
- \`description\`: One sentence describing the skill's purpose
- \`triggers\`: Array of glob file patterns that activate the skill

### Commit Format
Follow Conventional Commits:
- \`feat(skills): add nextjs-seo skill\`
- \`fix(skills): correct trigger pattern in typescript-strict\`
`;

export function registerPrompts(server: McpServer, _indexer: SkillIndexer): void {

  // ── Prompt 1: skill_template ─────────────────────────────────────────────
  server.prompt(
    'skill_template',
    'Returns the standard SKILL.md template with frontmatter and body sections to help you create a new skill.',
    {
      category: z.string().optional().describe(
        'Optional: the target category (e.g. "frontend") to include in the template comment',
      ),
    },
    ({ category }) => {
      const categoryNote = category
        ? `\n> This skill is intended for the **\`${category}\`** category.\n`
        : '';

      return {
        messages: [{
          role: 'user',
          content: {
            type: 'text',
            text: [
              '## SKILL.md Template',
              categoryNote,
              'Use the following template as a starting point for your new skill:',
              '',
              '```markdown',
              SKILL_TEMPLATE,
              '```',
              '',
              '**Remember:** Run `npm run validate` before submitting.',
            ].join('\n'),
          },
        }],
      };
    },
  );

  // ── Prompt 2: contributing_guide ─────────────────────────────────────────
  server.prompt(
    'contributing_guide',
    'Returns key excerpts from the CONTRIBUTING.md for skill authorship and pull request guidelines.',
    {},
    () => ({
      messages: [{
        role: 'user',
        content: {
          type: 'text',
          text: CONTRIBUTING_EXCERPT,
        },
      }],
    }),
  );

  // ── Prompt 3: skill_review ───────────────────────────────────────────────
  server.prompt(
    'skill_review',
    'Given a skill name, returns the full skill content and asks the agent to review it for quality, completeness, and correctness.',
    {
      skill_name: z.string().min(1).describe('Name of the skill to review'),
    },
    ({ skill_name }) => {
      const skill = _indexer.findSkill(skill_name);

      if (!skill) {
        return {
          messages: [{
            role: 'user',
            content: {
              type: 'text',
              text: `Skill "${skill_name}" was not found in the registry. Use the \`search_skills\` tool to find valid skill names.`,
            },
          }],
        };
      }

      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: [
                `Please review the following skill from the \`${skill.category}\` category:`,
                '',
                '```markdown',
                skill.rawContent,
                '```',
                '',
                'Evaluate it for:',
                '1. **Completeness** — Does it have clear objectives and guidelines?',
                '2. **Trigger accuracy** — Are the glob patterns specific enough?',
                '3. **Actionability** — Are the instructions concrete for an AI agent?',
                '4. **Anti-patterns** — Does it mention what to avoid?',
                '',
                'Provide suggestions for improvement if needed.',
              ].join('\n'),
            },
          },
        ],
      };
    },
  );
}
