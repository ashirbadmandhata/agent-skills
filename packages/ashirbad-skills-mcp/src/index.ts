#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SkillIndexer } from './indexer.js';
import { registerTools } from './tools.js';
import { registerResources } from './resources.js';
import { registerPrompts } from './prompts.js';

const SERVER_NAME = 'ashirbad-skills-mcp';
const SERVER_VERSION = '1.0.0';

// ─── Bootstrap ───────────────────────────────────────────────────────────────

async function main() {
  const isDev = process.env.NODE_ENV === 'development';
  const skillsRoot = process.env.SKILLS_ROOT;

  // 1. Build the skill indexer (resolves skills/ root automatically)
  const indexer = new SkillIndexer(skillsRoot);

  // 2. Create the MCP server
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
    },
  );

  // 3. Register all capabilities
  registerTools(server, indexer);
  registerResources(server, indexer);
  registerPrompts(server, indexer);

  // 4. Hot reload watcher (dev mode only)
  if (isDev) {
    try {
      const { default: chokidar } = await import('chokidar');
      const watcher = chokidar.watch(indexer.getSkillsRoot(), {
        persistent: true,
        ignoreInitial: true,
        depth: 4,
        awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 },
      });

      const onChanged = (filePath: string) => {
        process.stderr.write(`[hot-reload] Change detected: ${filePath}\n`);
        indexer.invalidate();
        process.stderr.write('[hot-reload] Skill index invalidated — next request will re-scan.\n');
      };

      watcher
        .on('add', onChanged)
        .on('change', onChanged)
        .on('unlink', onChanged)
        .on('error', (err: unknown) => {
          process.stderr.write(`[hot-reload] Watcher error: ${err}\n`);
        });

      process.stderr.write(`[dev] Hot reload active — watching: ${indexer.getSkillsRoot()}\n`);
    } catch {
      process.stderr.write('[dev] chokidar not available; hot reload disabled.\n');
    }
  }

  // 5. Connect via stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log startup info to stderr (stdout is reserved for MCP protocol)
  const idx = indexer.getIndex();
  process.stderr.write(
    `[${SERVER_NAME} v${SERVER_VERSION}] Ready — ${idx.skills.length} skills across ${idx.categories.length} categories.\n`,
  );
  if (isDev) {
    process.stderr.write('[dev] Development mode active.\n');
  }
}

main().catch(err => {
  process.stderr.write(`[${SERVER_NAME}] Fatal error: ${err}\n`);
  process.exit(1);
});
