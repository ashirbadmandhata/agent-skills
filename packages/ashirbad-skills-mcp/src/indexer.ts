import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SkillTrigger {
  match: string;
}

export interface SkillEntry {
  /** kebab-cased name from frontmatter */
  name: string;
  /** parent folder name, e.g. "frontend" */
  category: string;
  /** one-line description from frontmatter */
  description: string;
  /** glob trigger rules from frontmatter */
  triggers: SkillTrigger[];
  /** absolute path to SKILL.md */
  skillPath: string;
  /** full raw markdown content (frontmatter + body) */
  rawContent: string;
  /** body text below the frontmatter delimiter */
  body: string;
  /** mtime of SKILL.md at parse time */
  lastModified: Date;
  /** code examples under the examples/ folder */
  examples: { name: string; content: string }[];
}

export interface CategoryEntry {
  /** folder name, e.g. "frontend" */
  name: string;
  /** raw content of the category README.md */
  readme: string;
  /** number of skills in the category */
  skillCount: number;
}

export interface SkillIndex {
  skills: SkillEntry[];
  categories: CategoryEntry[];
  /** ISO timestamp of the last full re-index */
  indexedAt: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const FRONTMATTER_RE = /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/;

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } | null {
  const match = raw.match(FRONTMATTER_RE);
  if (!match) return null;
  try {
    const data = yaml.load(match[1]) as Record<string, unknown>;
    return { data, body: match[2] };
  } catch {
    return null;
  }
}

function normalizeTriggers(raw: unknown): SkillTrigger[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((t: unknown) => {
      if (typeof t === 'string') return { match: t };
      if (t && typeof t === 'object' && 'match' in t) return { match: String((t as Record<string,unknown>).match) };
      return null;
    })
    .filter((t): t is SkillTrigger => t !== null);
}

// ─── Indexer ─────────────────────────────────────────────────────────────────

/**
 * Resolves the `skills/` directory relative to this package so the MCP server
 * can be launched from anywhere in the monorepo.
 */
export function resolveSkillsRoot(override?: string): string {
  if (override) return path.resolve(override);
  // Walk up from packages/ashirbad-skills-mcp/src until we find skills/
  let dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
  for (let i = 0; i < 6; i++) {
    const candidate = path.join(dir, 'skills');
    if (fs.existsSync(candidate)) return candidate;
    dir = path.dirname(dir);
  }
  throw new Error('Could not locate the skills/ directory. Set SKILLS_ROOT env var.');
}

export function buildIndex(skillsRoot: string): SkillIndex {
  const skills: SkillEntry[] = [];
  const categories: CategoryEntry[] = [];

  if (!fs.existsSync(skillsRoot)) {
    return { skills, categories, indexedAt: new Date().toISOString() };
  }

  const categoryFolders = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  for (const categoryName of categoryFolders) {
    const categoryPath = path.join(skillsRoot, categoryName);

    // Read category README
    const readmePath = path.join(categoryPath, 'README.md');
    const readme = fs.existsSync(readmePath) ? fs.readFileSync(readmePath, 'utf8') : '';

    // Walk skill subfolders
    const skillFolders = fs
      .readdirSync(categoryPath, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name);

    let categorySkillCount = 0;

    for (const skillFolder of skillFolders) {
      const skillFilePath = path.join(categoryPath, skillFolder, 'SKILL.md');
      if (!fs.existsSync(skillFilePath)) continue;

      const rawContent = fs.readFileSync(skillFilePath, 'utf8');
      const parsed = parseFrontmatter(rawContent);
      if (!parsed) continue;

      const { data, body } = parsed;
      const stat = fs.statSync(skillFilePath);

      // Walk optional examples folder
      const examples: { name: string; content: string }[] = [];
      const examplesPath = path.join(categoryPath, skillFolder, 'examples');
      if (fs.existsSync(examplesPath) && fs.statSync(examplesPath).isDirectory()) {
        const files = fs.readdirSync(examplesPath, { withFileTypes: true });
        for (const file of files) {
          if (file.isFile()) {
            const filePath = path.join(examplesPath, file.name);
            const content = fs.readFileSync(filePath, 'utf8');
            examples.push({ name: file.name, content });
          }
        }
      }

      const entry: SkillEntry = {
        name: String(data.name ?? skillFolder),
        category: categoryName,
        description: String(data.description ?? ''),
        triggers: normalizeTriggers(data.triggers),
        skillPath: skillFilePath,
        rawContent,
        body: body.trim(),
        lastModified: stat.mtime,
        examples,
      };

      skills.push(entry);
      categorySkillCount++;
    }

    categories.push({ name: categoryName, readme, skillCount: categorySkillCount });
  }

  return { skills, categories, indexedAt: new Date().toISOString() };
}

/**
 * Simple in-memory cache that can be invalidated externally (e.g. by hot reload).
 */
export class SkillIndexer {
  private _index: SkillIndex | null = null;
  private readonly skillsRoot: string;

  constructor(skillsRoot?: string) {
    this.skillsRoot = resolveSkillsRoot(skillsRoot);
  }

  getSkillsRoot(): string {
    return this.skillsRoot;
  }

  /** Returns cached index or builds a fresh one. */
  getIndex(): SkillIndex {
    if (!this._index) this._index = buildIndex(this.skillsRoot);
    return this._index;
  }

  /** Forces a full re-scan of the skills directory. */
  invalidate(): void {
    this._index = null;
  }

  // ── Convenience query methods ─────────────────────────────────────────────

  findSkill(name: string): SkillEntry | undefined {
    return this.getIndex().skills.find(
      s => s.name === name || `${s.category}/${s.name}` === name,
    );
  }

  findCategory(name: string): CategoryEntry | undefined {
    return this.getIndex().categories.find(c => c.name === name);
  }

  search(query: string): SkillEntry[] {
    const q = query.toLowerCase();
    return this.getIndex().skills.filter(
      s =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.body.toLowerCase().includes(q) ||
        s.triggers.some(t => t.match.toLowerCase().includes(q)),
    );
  }

  listByCategory(category: string): SkillEntry[] {
    return this.getIndex().skills.filter(s => s.category === category);
  }
}
