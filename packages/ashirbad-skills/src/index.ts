#!/usr/bin/env node

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = require(join(__dirname, '..', 'package.json')) as { version: string };

import { Command } from 'commander';
import { handleInstall } from './commands/install.js';
import { handleUpdate } from './commands/update.js';
import { handleUninstall } from './commands/uninstall.js';
import { handleDoctor } from './commands/doctor.js';
import { handleList } from './commands/list.js';
import { handleSearch } from './commands/search.js';

const program = new Command();

program
  .name('ashirbad-skills')
  .description('A modular CLI to discover, install, update, and audit AI coding agent skills.')
  .version(pkg.version);


program
  .command('install')
  .argument('[skill]', 'Specific skill to install')
  .option('--all', 'Install all available skills')
  .description('Install skills into the workspace')
  .action(async (skill, options) => {
    await handleInstall(skill, options);
  });

program
  .command('update')
  .description('Update all installed skills to their latest versions')
  .action(async () => {
    await handleUpdate();
  });

program
  .command('uninstall')
  .argument('[skill]', 'Specific skill to uninstall')
  .description('Uninstall one or more skills from the workspace')
  .action(async (skill) => {
    await handleUninstall(skill);
  });

program
  .command('doctor')
  .description('Check workspace health and verify skill configuration integrity')
  .action(async () => {
    await handleDoctor();
  });

program
  .command('list')
  .description('List currently installed skills in the workspace')
  .action(async () => {
    await handleList();
  });

program
  .command('search')
  .argument('<keyword>', 'Keyword to search for in the skill registry')
  .description('Search for skills in the registry')
  .action(async (keyword) => {
    await handleSearch(keyword);
  });

// Handle default/empty execution (show help)
if (!process.argv.slice(2).length) {
  program.outputHelp();
} else {
  program.parseAsync(process.argv);
}
