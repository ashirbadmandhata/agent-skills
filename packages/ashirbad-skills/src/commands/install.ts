import ora from 'ora';
import inquirer from 'inquirer';
import { REGISTRY_SKILLS, findSkill } from '../utils/registry.js';
import { AgentInstaller } from '../utils/installer.js';
import { logger } from '../utils/logger.js';
import chalk from 'chalk';

interface InstallOptions {
  all?: boolean;
}

export async function handleInstall(skillName?: string, options?: InstallOptions) {
  const osName = AgentInstaller.getOS();
  const detections = AgentInstaller.detectEnvironments();
  const activeEnvs = detections.filter(d => d.detected).map(d => d.name);

  logger.info(`Platform: ${chalk.bold(osName)}`);
  if (activeEnvs.length > 0) {
    logger.info(`Detected Active Environments: ${chalk.bold(activeEnvs.join(', '))}`);
  } else {
    logger.warn('No active Agent/IDE configurations detected in workspace. Installing to core path.');
  }

  if (options?.all) {
    await installAllSkills();
    return;
  }

  if (skillName) {
    await installSingleSkill(skillName);
    return;
  }

  // Interactive flow
  try {
    const answers = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'skills',
        message: 'Select the skills you want to install:',
        choices: REGISTRY_SKILLS.map(s => ({
          name: `${s.name} (${s.category} - matches ${s.triggers.join(', ')})`,
          value: s.name
        })),
        pageSize: 15
      }
    ]);

    if (answers.skills.length === 0) {
      logger.warn('No skills selected for installation.');
      return;
    }

    const spinner = ora('Installing selected skills...').start();
    let totalMessages: string[] = [];
    let installedCount = 0;
    
    for (const name of answers.skills) {
      const skill = findSkill(name);
      if (skill) {
        const result = AgentInstaller.install(skill);
        if (result.success) {
          installedCount++;
          totalMessages.push(...result.messages);
        }
      }
    }
    spinner.succeed(`Successfully installed ${installedCount} skill(s).`);
    totalMessages.forEach(msg => logger.dim(`  └─ ${msg}`));
  } catch (err: any) {
    logger.error(`Interactive install failed: ${err.message}`);
  }
}

async function installSingleSkill(name: string) {
  const skill = findSkill(name);
  if (!skill) {
    logger.error(`Skill "${name}" was not found in the registry.`);
    logger.info('Use `npx ashirbad-skills search` to find available skills.');
    process.exit(1);
  }

  const spinner = ora(`Installing skill: ${skill.name}...`).start();
  const result = AgentInstaller.install(skill);
  if (result.success) {
    spinner.succeed(`Skill "${skill.name}" installed successfully.`);
    result.messages.forEach(msg => logger.dim(`  └─ ${msg}`));
  } else {
    spinner.fail(`Failed to install skill "${skill.name}":`);
    result.messages.forEach(msg => logger.error(`  └─ ${msg}`));
    process.exit(1);
  }
}

async function installAllSkills() {
  const spinner = ora('Installing all available registry skills...').start();
  let totalMessages: string[] = [];
  let success = true;

  for (const skill of REGISTRY_SKILLS) {
    const result = AgentInstaller.install(skill);
    if (result.success) {
      totalMessages.push(...result.messages);
    } else {
      success = false;
      totalMessages.push(...result.messages);
    }
  }

  if (success) {
    spinner.succeed(`All ${REGISTRY_SKILLS.length} skills installed successfully.`);
    totalMessages.forEach(msg => logger.dim(`  └─ ${msg}`));
  } else {
    spinner.fail('Failed to install all skills.');
    totalMessages.forEach(msg => logger.error(`  └─ ${msg}`));
    process.exit(1);
  }
}
