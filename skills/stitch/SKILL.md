---
name: stitch
model: haiku
description: Step-by-step guide for generating and managing UI screens using the Stitch MCP tools.
requires: needs Stitch MCP
---

Use this workflow when generating UI designs with Stitch:

## 1. Get or create a project

- List existing projects: `list_projects`
- Or create one: `create_project` with a title

## 2. Set up a design system (optional but recommended)

- List existing design systems: `list_design_systems` (pass the projectId)
- Create one: `create_design_system` — configure colors, fonts, and roundness
- Always call `update_design_system` immediately after creating one to activate it

## 3. Generate screens

- Generate a new screen: `generate_screen_from_text` with a detailed prompt
  - Be specific: describe layout, content, purpose, and any constraints
  - Specify `deviceType`: MOBILE, DESKTOP, or TABLET
- Check output: if the tool returns `output_components` with suggestions, present them to the user

## 4. Edit or iterate

- Edit existing screens: `edit_screens` with a prompt describing the changes
- Generate variants: `generate_variants` to explore layout/color/font alternatives
  - Use `creativeRange`: REFINE (subtle), EXPLORE (balanced), or REIMAGINE (radical)

## 5. Apply design system to screens

- Use `apply_design_system` to restyle screens with the chosen design system
- Fetch screen instances from `get_project` to get the correct instance IDs

## Tips

- Generation can take a few minutes — do NOT retry if slow
- If a generation fails with a connection error, check with `get_screen` before retrying
- Use `list_screens` to see all screens in a project
