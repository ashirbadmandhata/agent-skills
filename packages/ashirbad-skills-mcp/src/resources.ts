import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { SkillIndexer } from './indexer.js';

export function registerResources(server: McpServer, indexer: SkillIndexer): void {

  // ── Resource 1: skills://index ───────────────────────────────────────────
  // Static URI — returns the full JSON skill index.
  server.resource(
    'skills-index',
    'skills://index',
    {
      description: 'The complete, auto-generated JSON index of all skills and categories.',
      mimeType: 'application/json',
    },
    async (uri) => {
      const index = indexer.getIndex();
      return {
        contents: [{
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              indexedAt: index.indexedAt,
              totalSkills: index.skills.length,
              totalCategories: index.categories.length,
              categories: index.categories.map(c => ({
                name: c.name,
                skillCount: c.skillCount,
              })),
              skills: index.skills.map(s => ({
                name: s.name,
                category: s.category,
                description: s.description,
                triggers: s.triggers,
                lastModified: s.lastModified,
                examples: s.examples.map(ex => ex.name)
              })),
            },
            null,
            2,
          ),
        }],
      };
    },
  );

  // ── Resource 2: skill://{name} ───────────────────────────────────────────
  // Dynamic template — returns the raw SKILL.md for a specific skill.
  server.resource(
    'skill-content',
    new ResourceTemplate('skill://{name}', {
      list: async () => {
        const { skills } = indexer.getIndex();
        return {
          resources: skills.map(s => ({
            uri: `skill://${s.name}`,
            name: s.name,
            description: s.description,
            mimeType: 'text/markdown',
          })),
        };
      },
    }),
    {
      description: 'Returns the raw SKILL.md content for a specific skill. Example: skill://nextjs-seo',
      mimeType: 'text/markdown',
    },
    async (uri, { name }) => {
      const skillName = Array.isArray(name) ? name[0] : name;
      const skill = indexer.findSkill(skillName);

      if (!skill) {
        return {
          contents: [{
            uri: uri.href,
            mimeType: 'text/plain',
            text: `Skill "${skillName}" not found in registry. Use the search_skills tool to browse available skills.`,
          }],
        };
      }

      return {
        contents: [{
          uri: uri.href,
          mimeType: 'text/markdown',
          text: skill.rawContent,
        }],
      };
    },
  );

  // ── Resource 3: category://{name} ────────────────────────────────────────
  // Dynamic template — returns the README.md for a category.
  server.resource(
    'category-readme',
    new ResourceTemplate('category://{name}', {
      list: async () => {
        const { categories } = indexer.getIndex();
        return {
          resources: categories.map(c => ({
            uri: `category://${c.name}`,
            name: c.name,
            description: `README for the ${c.name} skill category (${c.skillCount} skills)`,
            mimeType: 'text/markdown',
          })),
        };
      },
    }),
    {
      description: 'Returns the README.md for a skill category. Example: category://frontend',
      mimeType: 'text/markdown',
    },
    async (uri, { name }) => {
      const catName = Array.isArray(name) ? name[0] : name;
      const cat = indexer.findCategory(catName);

      if (!cat) {
        const { categories } = indexer.getIndex();
        return {
          contents: [{
            uri: uri.href,
            mimeType: 'text/plain',
            text: `Category "${catName}" not found. Available: ${categories.map(c => c.name).join(', ')}`,
          }],
        };
      }

      return {
        contents: [{
          uri: uri.href,
          mimeType: 'text/markdown',
          text: cat.readme || `# ${cat.name}\n\nNo README found for this category.`,
        }],
      };
    },
  );
}
