import { searchSkills } from '../utils/registry.js';
import { logger } from '../utils/logger.js';
import chalk from 'chalk';

export async function handleSearch(keyword: string) {
  if (!keyword || keyword.trim() === '') {
    logger.error('Please specify a search term. E.g. `npx ashirbad-skills search nextjs`');
    process.exit(1);
  }

  const results = searchSkills(keyword);

  if (results.length === 0) {
    logger.warn(`No skills match the query "${keyword}" in our registry.`);
    return;
  }

  logger.heading(`🔍 Search Results for "${keyword}" (${results.length} match(es))`);

  for (const skill of results) {
    console.log(`✨ ${chalk.green(skill.name)} ${chalk.dim(`(category: ${skill.category})`)}`);
    console.log(`   ${chalk.white(skill.description)}`);
    console.log(`   ${chalk.dim('Triggers:')} ${chalk.yellow(skill.triggers.join(', '))}`);
    console.log();
  }
}
