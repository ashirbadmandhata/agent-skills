import ora from 'ora';
import inquirer from 'inquirer';
import { readManifest } from '../utils/config.js';
import { AgentInstaller } from '../utils/installer.js';
import { logger } from '../utils/logger.js';

export async function handleUninstall(skillName?: string) {
  const manifest = readManifest();
  const installedSkills = Object.keys(manifest.dependencies);

  if (installedSkills.length === 0) {
    logger.warn('No installed skills found to uninstall.');
    return;
  }

  if (skillName) {
    await uninstallSingleSkill(skillName);
    return;
  }

  // Interactive flow
  try {
    const answers = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'skills',
        message: 'Select the skills you want to uninstall:',
        choices: installedSkills.map(name => ({
          name: `${name} (category: ${manifest.dependencies[name].category})`,
          value: name
        }))
      }
    ]);

    if (answers.skills.length === 0) {
      logger.warn('No skills selected for uninstallation.');
      return;
    }

    const spinner = ora('Uninstalling selected skills...').start();
    let totalMessages: string[] = [];
    let success = true;

    for (const name of answers.skills) {
      const result = AgentInstaller.uninstall(name);
      if (result.success) {
        totalMessages.push(...result.messages);
      } else {
        success = false;
        totalMessages.push(...result.messages);
      }
    }

    if (success) {
      spinner.succeed(`Successfully uninstalled ${answers.skills.length} skill(s).`);
      totalMessages.forEach(msg => logger.dim(`  └─ ${msg}`));
    } else {
      spinner.fail('Uninstallation failed.');
      totalMessages.forEach(msg => logger.error(`  └─ ${msg}`));
    }
  } catch (err: any) {
    logger.error(`Interactive uninstall failed: ${err.message}`);
  }
}

async function uninstallSingleSkill(name: string) {
  const spinner = ora(`Uninstalling skill: ${name}...`).start();
  const result = AgentInstaller.uninstall(name);
  if (result.success) {
    spinner.succeed(`Skill "${name}" uninstalled successfully.`);
    result.messages.forEach(msg => logger.dim(`  └─ ${msg}`));
  } else {
    spinner.fail(`Failed to uninstall skill "${name}":`);
    result.messages.forEach(msg => logger.error(`  └─ ${msg}`));
    process.exit(1);
  }
}
