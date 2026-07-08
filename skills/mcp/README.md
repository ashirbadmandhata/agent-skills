# Model Context Protocol (MCP) Skills

Skills for developing, register, and hosting Model Context Protocol (MCP) servers.

## 🎯 Key Focus Areas

- **MCP server scaffolding**
- **Custom tool & resource definitions**
- **Prompts template registration**
- **Transport layers (SSE, Stdio)**
- **MCP server security & sandboxing**

## 🚀 How to Add a Skill Here

To add a new skill to this category:
1. Create a subdirectory: `skills/mcp/your-skill-name`
2. Add a `SKILL.md` file inside that folder.
3. Define the metadata frontmatter at the top of the file:
   ```yaml
   ---
   name: your-skill-name
   description: Briefly explain the skill capability
   triggers:
     - match: "**/pattern"
   ---
   ```
