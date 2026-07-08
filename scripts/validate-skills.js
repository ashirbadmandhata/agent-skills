import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

const SKILLS_DIR = path.resolve('skills');

function getSkillsFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  const list = fs.readdirSync(dir);
  for (const item of list) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      getSkillsFiles(fullPath, files);
    } else if (item === 'SKILL.md') {
      files.push(fullPath);
    }
  }
  return files;
}

function validateSkillFile(filePath) {
  console.log(`Validating: ${path.relative(process.cwd(), filePath)}`);
  const content = fs.readFileSync(filePath, 'utf8');
  
  // Extract frontmatter
  const frontmatterRegex = /^---\r?\n([\s\S]+?)\r?\n---\r?\n/;
  const match = content.match(frontmatterRegex);
  if (!match) {
    throw new Error(`SKILL.md does not contain valid YAML frontmatter delimited by triple-dashes (---)`);
  }
  
  const yamlContent = match[1];
  let data;
  try {
    data = yaml.load(yamlContent);
  } catch (err) {
    throw new Error(`Invalid YAML frontmatter: ${err.message}`);
  }
  
  if (!data) {
    throw new Error(`YAML frontmatter is empty`);
  }
  
  // Validate name
  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    throw new Error(`Missing or empty 'name' property in frontmatter`);
  }
  const kebabRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  if (!kebabRegex.test(data.name)) {
    throw new Error(`'name' "${data.name}" must be kebab-cased (lowercase letters, numbers, and hyphens)`);
  }
  
  // Validate description
  if (!data.description || typeof data.description !== 'string' || data.description.trim() === '') {
    throw new Error(`Missing or empty 'description' property in frontmatter`);
  }
  
  // Validate triggers (optional but if present must be array of matching rules or strings)
  if (data.triggers) {
    if (!Array.isArray(data.triggers)) {
      throw new Error(`'triggers' property must be an array`);
    }
    for (const trigger of data.triggers) {
      if (typeof trigger === 'string') {
        if (trigger.trim() === '') {
          throw new Error(`Empty string trigger found`);
        }
      } else if (typeof trigger === 'object' && trigger !== null) {
        if (!trigger.match || typeof trigger.match !== 'string' || trigger.match.trim() === '') {
          throw new Error(`Trigger object must have a non-empty 'match' string property`);
        }
      } else {
        throw new Error(`Triggers must be strings or objects with a 'match' string property`);
      }
    }
  }
  
  // Make sure there is content after frontmatter
  const restContent = content.substring(match[0].length).trim();
  if (restContent.length === 0) {
    throw new Error(`SKILL.md contains frontmatter but has no body content`);
  }
}

function main() {
  const skillFiles = getSkillsFiles(SKILLS_DIR);
  console.log(`Found ${skillFiles.length} skills to validate.`);
  
  let hasErrors = false;
  for (const file of skillFiles) {
    try {
      validateSkillFile(file);
    } catch (err) {
      console.error(`\x1b[31mError in ${path.relative(process.cwd(), file)}:\x1b[0m ${err.message}`);
      hasErrors = true;
    }
  }
  
  if (hasErrors) {
    console.error('\n\x1b[31mValidation failed!\x1b[0m Please fix the errors above.');
    process.exit(1);
  } else {
    console.log('\n\x1b[32mAll skills validated successfully!\x1b[0m');
  }
}

main();
