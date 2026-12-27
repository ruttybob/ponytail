# Ponytail

Install from a local checkout of the fork, not a copy of this folder. Use the same Node as Pi Roam (26.15.1 or later). In `roam-plugin/` run `npm ci`, then `pi-roam plugin install .`. This plugin reads the sibling `skills/` folder. Server and worker must share the same home directory.

Open **Ponytail** below the composer as the owner. Off adds no instructions. Lite suggests a smaller option, Full applies the smallest complete change, Ultra challenges unnecessary work. The level is saved on first use of a session (initially Full). Changing **New sessions** leaves existing choices alone. The worker reads the level on each request. The chip, not a slash command in a skill, controls persistence.

Each row has two independent switches, initially off. **Skill** links the original folder into `~/.config/pi/skills`. **Template** publishes a slash prompt such as `/ponytail-review <task>` in `~/.config/pi/prompts`. User skills and templates must be enabled in Pi Roam. These are device-wide, not session settings. Switch them off before uninstalling. The plugin removes only its own links. Generated templates and levels live in `~/.config/pi/ponytail`.

With the composer open the plugin checks `origin/main` (fork) and `upstream/main` (original) hourly using authenticated `gh`. Any commit not in local HEAD counts, even outside the plugin. **Check now** bypasses the timer. **Update** requires confirmation, a clean main branch, Git with `merge-tree --write-tree`, and `git-leak-check` on PATH. It merges locally, never pushes. A conflict requires manual resolution. Skill content changes immediately; review plugin code and run `npm ci` and `pi-roam apply` to activate code changes.

Run `npm run check`, `npm test` and `npm run test:page` here.
