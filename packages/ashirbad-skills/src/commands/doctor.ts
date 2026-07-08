import { AgentInstaller } from '../utils/installer.js';
import { logger } from '../utils/logger.js';
import chalk from 'chalk';
import ora from 'ora';

export async function handleDoctor() {
  logger.heading('🩺 Ashirbad Skills Doctor: Workspace Diagnostics');

  const spinner = ora('Checking workspace status and integrity...').start();
  const result = AgentInstaller.verify();

  spinner.info(`Detected Platform: ${chalk.bold(result.os)}`);
  
  const activeEnvs = result.detections.filter(d => d.detected).map(d => d.name);
  if (activeEnvs.length > 0) {
    spinner.info(`Detected Active Environments: ${chalk.bold(activeEnvs.join(', '))}`);
  } else {
    spinner.warn('No active Agent/IDE configurations detected in workspace.');
  }

  console.log(chalk.bold('\n  Diagnostic Integrity Logs:'));
  result.messages.forEach(msg => {
    if (msg.startsWith('[OK]')) {
      logger.success(`  ${msg.substring(5)}`);
    } else if (msg.startsWith('[WARNING]')) {
      logger.warn(`  ${msg.substring(10)}`);
    } else if (msg.startsWith('[ERROR]')) {
      logger.error(`  ${msg.substring(8)}`);
    } else {
      logger.info(`  ${msg}`);
    }
  });

  console.log();
  if (result.success) {
    logger.success('Doctor check passed! Workspace configuration is healthy.');
  } else {
    logger.error('Doctor check failed. Some installed skills have missing or out-of-sync files.');
    logger.info('Tip: Run `npx ashirbad-skills update` to restore rules.');
    process.exit(1);
  }
}
