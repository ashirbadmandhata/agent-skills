import { readManifest } from '../utils/config.js';
import { findSkill } from '../utils/registry.js';
import { logger } from '../utils/logger.js';
import chalk from 'chalk';

export async function handleList() {
  const manifest = readManifest();
  const installedSkills = Object.keys(manifest.dependencies);

  if (installedSkills.length === 0) {
    logger.warn('No skills currently installed in this workspace.');
    logger.info('Run `npx ashirbad-skills install` to choose and install skills.');
    return;
  }

  logger.heading(`📋 Installed AI Skills (${installedSkills.length})`);
  
  // Custom printed table formatting
  console.log(chalk.bold('  %-25s %-15s %-25s %-30s')
    .replace('%-25s', 'Skill Name'.padEnd(25))
    .replace('%-15s', 'Category'.padEnd(15))
    .replace('%-25s', 'Installed At'.padEnd(25))
    .replace('%-30s', 'Active File Triggers'.padEnd(30))
  );
  console.log(chalk.dim('  ' + '-'.repeat(95)));

  for (const name of installedSkills) {
    const dep = manifest.dependencies[name];
    const registrySkill = findSkill(name);
    const triggers = registrySkill ? registrySkill.triggers.join(', ') : 'unknown';
    const dateStr = new Date(dep.installedAt).toLocaleString();

    console.log(`  %-25s %-15s %-25s %-30s`
      .replace('%-25s', chalk.green(name).padEnd(25))
      .replace('%-15s', chalk.cyan(dep.category).padEnd(15))
      .replace('%-25s', chalk.dim(dateStr).padEnd(25))
      .replace('%-30s', chalk.yellow(triggers).padEnd(30))
    );
  }
  console.log();
}
