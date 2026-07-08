# Installation & Usage Guide

This guide explains how to install, manage, and distribute skills from this registry into your project environment.

---

## 🚀 Getting Started

To install agent skills, you should use the open-source CLI manager `skills` (often run via `npx skills@latest`).

### Step 1: Initialize Skills in Your Target Project
Navigate to the root directory of the project where you want to use these skills, and run:

```bash
npx skills@latest init
```

This command:
1. Creates a local `.agents/` folder.
2. Creates a `.skills.json` manifest to track installed capabilities (similar to a `package.json` for npm packages).
3. Configures a local `skills-lock.json` file for reproducible environments.

---

## 📥 Installing Skills

You can install skills from this registry using the CLI shorthand syntax.

### 1. Install an Entire Category
To download all skills inside a category (e.g. `performance`):
```bash
npx skills@latest add <github-username>/<repo-name>/skills/performance
```

### 2. Install a Specific Skill
To download a single specific skill (e.g. `react-rendering` inside `frontend`):
```bash
npx skills@latest add <github-username>/<repo-name>/skills/frontend/react-rendering
```

### 3. Install from a Specific Commit/Branch
You can target specific commits or experimental branches:
```bash
npx skills@latest add <github-username>/<repo-name>/skills/cloud/aws-lambda#experimental-branch
```

---

## 🛠️ Offline & Manual Setup

If you are developing in an offline environment or prefer not to use `npx`, you can manually link files:

1. Clone or download this registry:
   ```bash
   git clone https://github.com/your-username/ai-skills.git
   ```
2. Create an `.agents/skills` folder at your project root.
3. Copy the desired skill folder directly into it:
   ```bash
   # Example: Copying the nextjs-seo skill
   cp -r /path/to/ai-skills/skills/frameworks/nextjs-seo/ /path/to/target-project/.agents/skills/nextjs-seo/
   ```

---

## 👥 Team Sharing Best Practices

To ensure all developers on a project share the same AI coding guidelines:

1. **Commit the Manifest**: Always commit `.skills.json` and `skills-lock.json` to Git. Do NOT commit the downloaded `.agents/skills/` directory (it is ignored by our default `.gitignore` to save space and avoid duplicate file scanning).
2. **Setup Post-Clone Script**: Add a post-install hook to your target project's `package.json` to automatically download skills for newly onboarded team members:
   ```json
   {
     "scripts": {
       "postinstall": "npx skills@latest install"
     }
   }
   ```
   Now, running `npm install` will automatically restore all skills declared in `.skills.json`.
