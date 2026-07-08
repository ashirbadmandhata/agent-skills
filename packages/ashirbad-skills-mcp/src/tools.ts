import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { SkillIndexer } from './indexer.js';

export function registerTools(server: McpServer, indexer: SkillIndexer): void {

  // ── Tool 1: search_skills ────────────────────────────────────────────────
  server.tool(
    'search_skills',
    'Full-text search across all skill names, categories, descriptions, trigger patterns, and body content.',
    { query: z.string().min(1).describe('The search keyword or phrase') },
    async ({ query }) => {
      const results = indexer.search(query);

      if (results.length === 0) {
        return {
          content: [{
            type: 'text',
            text: `No skills found matching "${query}".`,
          }],
        };
      }

      const formatted = results.map(s => [
        `**${s.name}** (category: \`${s.category}\`)`,
        `Description: ${s.description}`,
        `Triggers: ${s.triggers.map(t => t.match).join(', ')}`,
      ].join('\n')).join('\n\n---\n\n');

      return {
        content: [{
          type: 'text',
          text: `Found **${results.length}** skill(s) matching "${query}":\n\n${formatted}`,
        }],
      };
    },
  );

  // ── Tool 2: list_categories ──────────────────────────────────────────────
  server.tool(
    'list_categories',
    'Returns all skill categories in the registry with their skill counts and descriptions.',
    {},
    async () => {
      const { categories } = indexer.getIndex();

      if (categories.length === 0) {
        return {
          content: [{ type: 'text', text: 'No categories found in the skills directory.' }],
        };
      }

      // Extract first non-empty line from category README as a subtitle
      const formatted = categories.map(c => {
        const subtitle = c.readme
          .split('\n')
          .map(l => l.trim())
          .find(l => l && !l.startsWith('#')) ?? '';
        return `- **\`${c.name}\`** — ${c.skillCount} skill(s)${subtitle ? `\n  ${subtitle}` : ''}`;
      }).join('\n');

      return {
        content: [{
          type: 'text',
          text: `## Skill Categories (${categories.length} total)\n\n${formatted}`,
        }],
      };
    },
  );

  // ── Tool 3: get_skill ────────────────────────────────────────────────────
  server.tool(
    'get_skill',
    'Returns full metadata and the complete SKILL.md content for a named skill.',
    {
      name: z.string().min(1).describe(
        'The skill name (kebab-cased) or "category/name" format, e.g. "nextjs-seo" or "frontend/nextjs-seo"',
      ),
    },
    async ({ name }) => {
      const skill = indexer.findSkill(name);
      if (!skill) {
        return {
          content: [{
            type: 'text',
            text: `Skill "${name}" not found. Use \`search_skills\` to discover available skills.`,
          }],
          isError: true,
        };
      }

      const examplesBlock = skill.examples.length > 0
        ? [
            '',
            '---',
            '',
            '### Extra Code Examples',
            ...skill.examples.map(ex => {
              const ext = ex.name.split('.').pop() ?? '';
              const lang = ['ts', 'tsx', 'js', 'jsx', 'json', 'yml', 'yaml', 'md'].includes(ext) ? ext : '';
              return [
                `#### File: \`${ex.name}\``,
                `\`\`\`${lang}`,
                ex.content.trim(),
                '```'
              ].join('\n');
            })
          ].join('\n')
        : '';

      const meta = [
        `## ${skill.name}`,
        `**Category:** \`${skill.category}\``,
        `**Description:** ${skill.description}`,
        `**Triggers:** ${skill.triggers.map(t => `\`${t.match}\``).join(', ')}`,
        `**Last Modified:** ${skill.lastModified.toISOString()}`,
        '',
        '---',
        '',
        '### Full SKILL.md Content',
        '```markdown',
        skill.rawContent,
        '```',
        examplesBlock
      ].join('\n');

      return { content: [{ type: 'text', text: meta }] };
    },
  );

  // ── Tool 4: list_skills_in_category ─────────────────────────────────────
  server.tool(
    'list_skills_in_category',
    'Returns a list of all skills belonging to a specific category.',
    {
      category: z.string().min(1).describe(
        'Category name, e.g. "frontend", "ai", "mcp"',
      ),
    },
    async ({ category }) => {
      const cat = indexer.findCategory(category);
      if (!cat) {
        const { categories } = indexer.getIndex();
        return {
          content: [{
            type: 'text',
            text: `Category "${category}" not found. Available categories: ${categories.map(c => c.name).join(', ')}`,
          }],
          isError: true,
        };
      }

      const skills = indexer.listByCategory(category);
      if (skills.length === 0) {
        return {
          content: [{
            type: 'text',
            text: `No skills found in category "${category}" yet. This category is ready for contributions!`,
          }],
        };
      }

      const formatted = skills.map(s =>
        `- **${s.name}**: ${s.description}\n  Triggers: ${s.triggers.map(t => `\`${t.match}\``).join(', ')}`,
      ).join('\n');

      return {
        content: [{
          type: 'text',
          text: `## ${category} Skills (${skills.length})\n\n${formatted}`,
        }],
      };
    },
  );
}
