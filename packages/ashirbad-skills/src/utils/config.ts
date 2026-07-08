import fs from 'fs';
import path from 'path';

export interface SkillManifestDependency {
  category: string;
  installedAt: string;
}

export interface SkillManifest {
  dependencies: Record<string, SkillManifestDependency>;
}

const MANIFEST_FILE = 'ashirbad-skills.json';
const AGENTS_DIR = '.agents';
const SKILLS_SUBDIR = 'skills';

export function getManifestPath(): string {
  return path.join(process.cwd(), MANIFEST_FILE);
}

export function getSkillsDirPath(): string {
  return path.join(process.cwd(), AGENTS_DIR, SKILLS_SUBDIR);
}

export function readManifest(): SkillManifest {
  const manifestPath = getManifestPath();
  if (!fs.existsSync(manifestPath)) {
    return { dependencies: {} };
  }
  try {
    const raw = fs.readFileSync(manifestPath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return { dependencies: {} };
  }
}

export function writeManifest(manifest: SkillManifest): void {
  const manifestPath = getManifestPath();
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
}

export function initProjectDirectories(): void {
  const agentsPath = path.join(process.cwd(), AGENTS_DIR);
  if (!fs.existsSync(agentsPath)) {
    fs.mkdirSync(agentsPath, { recursive: true });
  }
  const skillsPath = getSkillsDirPath();
  if (!fs.existsSync(skillsPath)) {
    fs.mkdirSync(skillsPath, { recursive: true });
  }
}

export function saveSkill(name: string, category: string, fileContent: string): void {
  initProjectDirectories();
  const skillDir = path.join(getSkillsDirPath(), name);
  if (!fs.existsSync(skillDir)) {
    fs.mkdirSync(skillDir, { recursive: true });
  }
  const skillFilePath = path.join(skillDir, 'SKILL.md');
  fs.writeFileSync(skillFilePath, fileContent, 'utf8');

  // Update manifest
  const manifest = readManifest();
  manifest.dependencies[name] = {
    category,
    installedAt: new Date().toISOString(),
  };
  writeManifest(manifest);
}

export function deleteSkill(name: string): boolean {
  const skillDir = path.join(getSkillsDirPath(), name);
  if (fs.existsSync(skillDir)) {
    fs.rmSync(skillDir, { recursive: true, force: true });
    
    // Update manifest
    const manifest = readManifest();
    if (manifest.dependencies[name]) {
      delete manifest.dependencies[name];
      writeManifest(manifest);
    }
    return true;
  }
  
  // If only in manifest, clean manifest
  const manifest = readManifest();
  if (manifest.dependencies[name]) {
    delete manifest.dependencies[name];
    writeManifest(manifest);
    return true;
  }
  return false;
}
