import ora from 'ora';
import { AgentInstaller } from '../utils/installer.js';
import { logger } from '../utils/logger.js';

export async function handleUpdate() {
  const spinner = ora('Checking and updating skills...').start();
  const result = AgentInstaller.update();
  if (result.success) {
    spinner.succeed('Update completed successfully.');
    result.messages.forEach(msg => logger.dim(`  └─ ${msg}`));
  } else {
    spinner.fail('Update failed:');
    result.messages.forEach(msg => logger.error(`  └─ ${msg}`));
    process.exit(1);
  }
}
