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
  
  // Custom printed table formatting with safe ANSI escape padding
  const header = chalk.bold(
    `  ${'Skill Name'.padEnd(25)} ` +
    `${'Category'.padEnd(15)} ` +
    `${'Installed At'.padEnd(25)} ` +
    `${'Active File Triggers'.padEnd(30)}`
  );
  console.log(header);
  console.log(chalk.dim('  ' + '-'.repeat(99)));

  for (const name of installedSkills) {
    const dep = manifest.dependencies[name];
    const registrySkill = findSkill(name);
    const triggers = registrySkill ? registrySkill.triggers.join(', ') : 'unknown';
    const dateStr = new Date(dep.installedAt).toLocaleString();

    const paddedName = chalk.green(name) + ' '.repeat(Math.max(0, 25 - name.length));
    const paddedCategory = chalk.cyan(dep.category) + ' '.repeat(Math.max(0, 15 - dep.category.length));
    const paddedDate = chalk.dim(dateStr) + ' '.repeat(Math.max(0, 25 - dateStr.length));
    const paddedTriggers = chalk.yellow(triggers) + ' '.repeat(Math.max(0, 30 - triggers.length));

    console.log(`  ${paddedName} ${paddedCategory} ${paddedDate} ${paddedTriggers}`);
  }
  console.log();
}
