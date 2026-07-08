export interface RegistrySkill {
  name: string;
  category: string;
  description: string;
  triggers: string[];
}

export const REGISTRY_SKILLS: RegistrySkill[] = [
  {
    name: 'react-rendering',
    category: 'frontend',
    description: 'Guidelines for React component rendering, strict mode, profiling, and hooks safety.',
    triggers: ['**/*.tsx', '**/*.jsx']
  },
  {
    name: 'nextjs-seo',
    category: 'frontend',
    description: 'Best practices for SEO optimization, meta tags, OpenGraph configuration, and sitemaps in Next.js.',
    triggers: ['app/layout.tsx', 'app/page.tsx', 'next.config.js']
  },
  {
    name: 'express-routing',
    category: 'backend',
    description: 'Directives for clean Express.js route structures, middleware chaining, and error controller patterns.',
    triggers: ['src/routes/**/*.ts', 'src/app.ts']
  },
  {
    name: 'fastify-schemas',
    category: 'backend',
    description: 'Schema serialization and input validation protocols for Fastify routes.',
    triggers: ['src/routes/**/*.ts', 'src/schemas/**/*.ts']
  },
  {
    name: 'postgres-indexing',
    category: 'database',
    description: 'Tuning instructions for PostgreSQL indexes, primary/foreign keys, and query profiling.',
    triggers: ['**/*.sql', 'prisma/schema.prisma']
  },
  {
    name: 'prisma-optimization',
    category: 'database',
    description: 'Instructions on query optimization, N+1 problem resolution, and relations handling with Prisma ORM.',
    triggers: ['prisma/schema.prisma']
  },
  {
    name: 'clerk-setup',
    category: 'authentication',
    description: 'Configuring Clerk middleware, session hooks, and route protectors.',
    triggers: ['middleware.ts', 'app/api/auth/**/*']
  },
  {
    name: 'aws-lambda',
    category: 'cloud',
    description: 'Serverless deployment guidelines, lambda handler configurations, and API gateway routes.',
    triggers: ['serverless.yml', 'handler.ts']
  },
  {
    name: 'openai-completions',
    category: 'ai',
    description: 'Best practices for calling OpenAI APIs, formatting system prompts, handling stream tokens, and function calling.',
    triggers: ['src/services/ai.ts', 'src/utils/llm.ts']
  },
  {
    name: 'langgraph-flow',
    category: 'agents',
    description: 'Architecting autonomous state machines, cycle handling, and memory buffers using LangGraph.',
    triggers: ['src/agents/**/*.ts']
  },
  {
    name: 'mcp-server',
    category: 'mcp',
    description: 'Guidelines for registration, resource hosting, and tool schema formats for Model Context Protocol servers.',
    triggers: ['package.json', 'src/index.ts']
  },
  {
    name: 'nextjs-routing',
    category: 'frameworks',
    description: 'Page Router vs App Router conventions, parallel routes, and intercepted routes in Next.js.',
    triggers: ['app/**/*', 'pages/**/*']
  },
  {
    name: 'react-native-navigation',
    category: 'mobile',
    description: 'Configuring React Navigation or Expo Router tabs, drawers, and modal transitions.',
    triggers: ['app.json', 'src/navigation/**/*']
  },
  {
    name: 'docker-ci',
    category: 'devops',
    description: 'Setting up lightweight Docker multi-stage builds, alpine configurations, and security scanning.',
    triggers: ['Dockerfile', '.dockerignore']
  },
  {
    name: 'jest-mocks',
    category: 'testing',
    description: 'Mocking mock dates, third-party libraries, database calls, and timers inside Jest tests.',
    triggers: ['**/*.test.ts', '**/*.spec.ts']
  },
  {
    name: 'owasp-headers',
    category: 'security',
    description: 'Directives for configuring Helmet headers, CORS policies, XSS sanitation, and rate limits.',
    triggers: ['src/app.ts', 'src/middleware/security.ts']
  },
  {
    name: 'vercel-edge',
    category: 'deployment',
    description: 'Deploying Vercel Edge functions, configuring caching, routing, and header redirection.',
    triggers: ['vercel.json', 'next.config.js']
  },
  {
    name: 'clean-architecture',
    category: 'architecture',
    description: 'Structuring project domains, data layers, use cases, and interfaces separately.',
    triggers: ['src/domain/**/*', 'src/data/**/*']
  },
  {
    name: 'lazy-loading',
    category: 'performance',
    description: 'Guidelines on dynamic importing, bundle optimization, and image formats to reduce loading latency.',
    triggers: ['**/*.tsx', '**/*.ts']
  },
  {
    name: 'tailwind-tokens',
    category: 'design',
    description: 'Configuring custom fonts, themes, spacings, and layout breakpoints inside Tailwind config.',
    triggers: ['tailwind.config.js', 'src/index.css']
  },
  {
    name: 'git-hooks',
    category: 'productivity',
    description: 'Configuring Husky, commitlint, and lint-staged to run pre-commit tests.',
    triggers: ['.husky/**/*', 'package.json']
  },
  {
    name: 'typescript-strict',
    category: 'languages',
    description: 'Advanced TypeScript patterns, strict compiler flag optimization, utility types, and generic setups.',
    triggers: ['tsconfig.json']
  },
  {
    name: 'graphql-resolvers',
    category: 'apis',
    description: 'Designing GraphQL schemas, database resolver efficiency, and Dataloader setups.',
    triggers: ['**/*.graphql', 'src/graphql/**/*']
  },
  {
    name: 'sanity-schemas',
    category: 'cms',
    description: 'Configuring document schemas, fields, blocks, and preview settings for Sanity CMS.',
    triggers: ['sanity.config.ts', 'schemas/**/*.ts']
  },
  {
    name: 'zustand-store',
    category: 'state-management',
    description: 'Directives for creating optimized Zustand store layers, slicing state, and middleware persistence.',
    triggers: ['src/store/**/*.ts', 'src/state/**/*.ts']
  },
  {
    name: 'shadcn-components',
    category: 'ui-libraries',
    description: 'Adding and extending Radix primitives, styling accessibility tags (WAI-ARIA), and component configuration.',
    triggers: ['components.json', 'src/components/ui/**/*']
  },
  {
    name: 'gsap-timelines',
    category: 'animations',
    description: 'Best practices for running GSAP animation timelines, scroll triggers, and performance animations.',
    triggers: ['**/*.tsx', '**/*.js']
  }
];

export function findSkill(name: string): RegistrySkill | undefined {
  return REGISTRY_SKILLS.find(s => s.name === name || `${s.category}/${s.name}` === name);
}

export function searchSkills(keyword: string): RegistrySkill[] {
  const cleanKeyword = keyword.toLowerCase();
  return REGISTRY_SKILLS.filter(
    s =>
      s.name.toLowerCase().includes(cleanKeyword) ||
      s.category.toLowerCase().includes(cleanKeyword) ||
      s.description.toLowerCase().includes(cleanKeyword)
  );
}

export function generateSkillMarkdown(skill: RegistrySkill): string {
  const triggersYaml = skill.triggers.map(t => `  - match: "${t}"`).join('\n');
  return `---
name: ${skill.name}
description: ${skill.description}
triggers:
${triggersYaml}
---

# ${skill.name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Skill

This skill contains engineering discipline and guidelines for **${skill.category}** development.

## 🎯 Objectives
- Enforce clean, high-performance coding standards.
- Guide structural implementations when modifying matching files.

## 🛠️ Instructions
1. Check the context of the files triggered: ${skill.triggers.join(', ')}.
2. Adhere to modularity, readability, and performance standards.
3. Reference correct design patterns under the \`${skill.category}\` category.
`;
}
