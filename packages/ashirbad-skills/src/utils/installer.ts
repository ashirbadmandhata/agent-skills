import fs from 'fs';
import path from 'path';
import os from 'os';
import { RegistrySkill, generateSkillMarkdown, findSkill, REGISTRY_SKILLS } from './registry.js';
import { saveSkill, deleteSkill, readManifest } from './config.js';

export interface EnvironmentDetection {
  name: string;
  detected: boolean;
  configPath?: string;
  installPath?: string;
}

export interface InstallerResult {
  success: boolean;
  os: string;
  detections: EnvironmentDetection[];
  messages: string[];
}

export class AgentInstaller {
  static getOS(): string {
    const platform = process.platform;
    if (platform === 'win32') return 'Windows';
    if (platform === 'darwin') return 'macOS';
    if (platform === 'linux') return 'Linux';
    return platform;
  }

  static detectEnvironments(): EnvironmentDetection[] {
    const cwd = process.cwd();
    const homedir = os.homedir();

    const envs: EnvironmentDetection[] = [
      {
        name: 'Cursor',
        detected: fs.existsSync(path.join(cwd, '.cursor')) || fs.existsSync(path.join(cwd, '.cursorrules')),
        configPath: path.join(cwd, '.cursor'),
        installPath: path.join(cwd, '.cursor', 'rules')
      },
      {
        name: 'VS Code',
        detected: fs.existsSync(path.join(cwd, '.vscode')),
        configPath: path.join(cwd, '.vscode'),
        installPath: path.join(cwd, '.vscode', 'rules')
      },
      {
        name: 'Claude Code',
        detected: fs.existsSync(path.join(cwd, '.claudeproj')) || fs.existsSync(path.join(cwd, '.claude')),
        configPath: path.join(cwd, '.claudeproj'),
        installPath: path.join(cwd, '.claudeproj', 'rules')
      },
      {
        name: 'Continue',
        detected: fs.existsSync(path.join(cwd, '.continue')) || fs.existsSync(path.join(homedir, '.continue')),
        configPath: fs.existsSync(path.join(cwd, '.continue')) ? path.join(cwd, '.continue') : path.join(homedir, '.continue'),
        installPath: fs.existsSync(path.join(cwd, '.continue')) 
          ? path.join(cwd, '.continue', 'rules') 
          : path.join(homedir, '.continue', 'rules')
      },
      {
        name: 'Windsurf',
        detected: fs.existsSync(path.join(cwd, '.windsurfrules')) || fs.existsSync(path.join(cwd, '.codeium')),
        configPath: cwd,
        installPath: path.join(cwd, '.windsurfrules')
      },
      {
        name: 'Roo Code',
        detected: fs.existsSync(path.join(cwd, '.roomodes')) || fs.existsSync(path.join(cwd, '.clinerules')),
        configPath: cwd,
        installPath: path.join(cwd, '.clinerules')
      },
      {
        name: 'Cline',
        detected: fs.existsSync(path.join(cwd, '.clinerules')) || fs.existsSync(path.join(cwd, '.cline')),
        configPath: cwd,
        installPath: path.join(cwd, '.clinerules')
      }
    ];

    return envs;
  }

  static install(skill: RegistrySkill): InstallerResult {
    const osName = this.getOS();
    const detections = this.detectEnvironments();
    const messages: string[] = [];
    let success = true;

    try {
      const markdown = generateSkillMarkdown(skill);
      
      // 1. Core installation in .agents/skills/
      saveSkill(skill.name, skill.category, markdown);
      messages.push(`Saved core skill definition in .agents/skills/${skill.name}`);

      // 2. Propagate to detected environments
      for (const env of detections) {
        if (!env.detected || !env.installPath) continue;

        if (env.name === 'Cursor') {
          // Write multiple rules to .cursor/rules/
          if (!fs.existsSync(env.installPath)) {
            fs.mkdirSync(env.installPath, { recursive: true });
          }
          const target = path.join(env.installPath, `${skill.name}.md`);
          fs.writeFileSync(target, markdown, 'utf8');
          messages.push(`Synced skill to Cursor rules folder: ${path.relative(process.cwd(), target)}`);
        } 
        
        else if (env.name === 'VS Code') {
          // Write rules to .vscode/rules/
          if (!fs.existsSync(env.installPath)) {
            fs.mkdirSync(env.installPath, { recursive: true });
          }
          const target = path.join(env.installPath, `${skill.name}.md`);
          fs.writeFileSync(target, markdown, 'utf8');
          messages.push(`Synced skill to VS Code rules folder: ${path.relative(process.cwd(), target)}`);
        } 
        
        else if (env.name === 'Claude Code') {
          // Write to .claudeproj/rules/
          if (!fs.existsSync(env.installPath)) {
            fs.mkdirSync(env.installPath, { recursive: true });
          }
          const target = path.join(env.installPath, `${skill.name}.md`);
          fs.writeFileSync(target, markdown, 'utf8');
          messages.push(`Synced skill to Claude Code rules folder: ${path.relative(process.cwd(), target)}`);
        } 
        
        else if (env.name === 'Continue') {
          // Write to .continue/rules/
          if (!fs.existsSync(env.installPath)) {
            fs.mkdirSync(env.installPath, { recursive: true });
          }
          const target = path.join(env.installPath, `${skill.name}.md`);
          fs.writeFileSync(target, markdown, 'utf8');
          messages.push(`Synced skill to Continue rules folder: ${path.relative(process.cwd(), target)}`);
        } 
        
        else if (env.name === 'Windsurf') {
          // Sync into single .windsurfrules file
          const target = env.installPath;
          this.syncSharedRulesFile(target, skill.name, skill.triggers, markdown);
          messages.push(`Synced skill block inside Windsurf rules file: ${path.relative(process.cwd(), target)}`);
        } 
        
        else if (env.name === 'Cline' || env.name === 'Roo Code') {
          // Sync into single .clinerules file
          const target = env.installPath;
          this.syncSharedRulesFile(target, skill.name, skill.triggers, markdown);
          messages.push(`Synced skill block inside Cline/Roo Code rules file: ${path.relative(process.cwd(), target)}`);
        }
      }

    } catch (err: any) {
      success = false;
      messages.push(`Error during installation: ${err.message}`);
    }

    return { success, os: osName, detections, messages };
  }

  static update(): InstallerResult {
    const osName = this.getOS();
    const detections = this.detectEnvironments();
    const messages: string[] = [];
    let success = true;

    try {
      const manifest = readManifest();
      const installedSkills = Object.keys(manifest.dependencies);

      if (installedSkills.length === 0) {
        messages.push('No installed skills found in the manifest.');
        return { success: true, os: osName, detections, messages };
      }

      let updatedCount = 0;
      for (const name of installedSkills) {
        const skill = findSkill(name);
        if (skill) {
          this.install(skill);
          updatedCount++;
        } else {
          messages.push(`Warning: Skill "${name}" is no longer in the registry registry.`);
        }
      }
      messages.push(`Updated ${updatedCount} skill(s) across all active environment folders.`);
    } catch (err: any) {
      success = false;
      messages.push(`Error during update: ${err.message}`);
    }

    return { success, os: osName, detections, messages };
  }

  static uninstall(skillName?: string): InstallerResult {
    const osName = this.getOS();
    const detections = this.detectEnvironments();
    const messages: string[] = [];
    let success = true;

    try {
      const manifest = readManifest();
      const skillsToRemove = skillName ? [skillName] : Object.keys(manifest.dependencies);

      if (skillsToRemove.length === 0) {
        messages.push('No skills selected for removal.');
        return { success: true, os: osName, detections, messages };
      }

      for (const name of skillsToRemove) {
        // 1. Remove core skill folder
        const removed = deleteSkill(name);
        if (removed) {
          messages.push(`Removed core skill: ${name}`);
        }

        // 2. Remove files from editor directories
        for (const env of detections) {
          if (!env.detected || !env.installPath) continue;

          if (env.name === 'Cursor' || env.name === 'VS Code' || env.name === 'Claude Code' || env.name === 'Continue') {
            const target = path.join(env.installPath, `${name}.md`);
            if (fs.existsSync(target)) {
              fs.unlinkSync(target);
              messages.push(`Deleted ${env.name} rule file: ${path.relative(process.cwd(), target)}`);
            }
          } 
          
          else if (env.name === 'Windsurf' || env.name === 'Cline' || env.name === 'Roo Code') {
            const target = env.installPath;
            if (fs.existsSync(target)) {
              this.removeSharedRulesBlock(target, name);
              messages.push(`Removed skill block from ${env.name} rules file: ${path.relative(process.cwd(), target)}`);
            }
          }
        }
      }

    } catch (err: any) {
      success = false;
      messages.push(`Error during uninstallation: ${err.message}`);
    }

    return { success, os: osName, detections, messages };
  }

  static verify(): InstallerResult {
    const osName = this.getOS();
    const detections = this.detectEnvironments();
    const messages: string[] = [];
    let success = true;

    try {
      const manifest = readManifest();
      const installedSkills = Object.keys(manifest.dependencies);

      if (installedSkills.length === 0) {
        messages.push('Diagnostic check: No skills registered in manifest.');
      } else {
        messages.push(`Diagnostic check: Found ${installedSkills.length} skill(s) declared in manifest.`);
        
        for (const name of installedSkills) {
          // Check core path
          const corePath = path.join(process.cwd(), '.agents', 'skills', name, 'SKILL.md');
          if (fs.existsSync(corePath)) {
            messages.push(`[OK] Core file exists for skill "${name}"`);
          } else {
            messages.push(`[ERROR] Missing core file for skill "${name}" at ${path.relative(process.cwd(), corePath)}`);
            success = false;
          }

          // Check environmental files
          for (const env of detections) {
            if (!env.detected || !env.installPath) continue;

            if (env.name === 'Cursor' || env.name === 'VS Code' || env.name === 'Claude Code' || env.name === 'Continue') {
              const fileTarget = path.join(env.installPath, `${name}.md`);
              if (!fs.existsSync(fileTarget)) {
                messages.push(`[WARNING] Missing sync file in ${env.name} rules folder: ${path.relative(process.cwd(), fileTarget)}`);
              }
            } 
            
            else if (env.name === 'Windsurf' || env.name === 'Cline' || env.name === 'Roo Code') {
              const fileTarget = env.installPath;
              if (fs.existsSync(fileTarget)) {
                const content = fs.readFileSync(fileTarget, 'utf8');
                const startMarker = `# --- ASHIRBAD-SKILLS: ${name} START ---`;
                if (!content.includes(startMarker)) {
                  messages.push(`[WARNING] Missing instruction block for skill "${name}" in ${env.name} rules file: ${path.relative(process.cwd(), fileTarget)}`);
                }
              }
            }
          }
        }
      }
    } catch (err: any) {
      success = false;
      messages.push(`Diagnostic error: ${err.message}`);
    }

    return { success, os: osName, detections, messages };
  }

  // Helper to sync skill blocks inside unified files (.clinerules, .windsurfrules)
  private static syncSharedRulesFile(filePath: string, skillName: string, triggers: string[], markdown: string) {
    const startMarker = `# --- ASHIRBAD-SKILLS: ${skillName} START ---\n# Triggers: ${triggers.join(', ')}`;
    const endMarker = `# --- ASHIRBAD-SKILLS: ${skillName} END ---`;
    const newBlock = `${startMarker}\n${markdown.trim()}\n${endMarker}`;

    let fileContent = '';
    if (fs.existsSync(filePath)) {
      fileContent = fs.readFileSync(filePath, 'utf8');
    }

    const regexEscapedStart = `# --- ASHIRBAD-SKILLS: ${skillName} START ---[\\s\\S]*?# --- ASHIRBAD-SKILLS: ${skillName} END ---`;
    const blockRegex = new RegExp(regexEscapedStart, 'g');

    const startMarkerOnly = `# --- ASHIRBAD-SKILLS: ${skillName} START ---`;
    if (fileContent.includes(startMarkerOnly)) {
      // Replace existing block
      fileContent = fileContent.replace(blockRegex, newBlock);
    } else {
      // Append block
      fileContent = fileContent ? `${fileContent}\n\n${newBlock}` : newBlock;
    }

    fs.writeFileSync(filePath, fileContent, 'utf8');
  }

  // Helper to remove skill blocks from unified files
  private static removeSharedRulesBlock(filePath: string, skillName: string) {
    if (!fs.existsSync(filePath)) return;

    let fileContent = fs.readFileSync(filePath, 'utf8');
    const regexEscapedStart = `\\r?\\n?\\r?\\n?# --- ASHIRBAD-SKILLS: ${skillName} START ---[\\s\\S]*?# --- ASHIRBAD-SKILLS: ${skillName} END ---`;
    const blockRegex = new RegExp(regexEscapedStart, 'g');

    fileContent = fileContent.replace(blockRegex, '').trim();

    if (fileContent.length === 0) {
      fs.unlinkSync(filePath);
    } else {
      fs.writeFileSync(filePath, fileContent, 'utf8');
    }
  }
}
