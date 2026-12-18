#!/usr/bin/env node
// Brings the components that teams publish (the @garage-teams/* packages installed in this app) into the app.
// Run before a build. Writes <dir>/index.ts, which registers every component under the type name the team's
// components file gives it.
//   garage-team-components --kind web --dir src/team
//   garage-team-components --kind native --dir src/team
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const args = process.argv.slice(2);
const option = (name: string, fallback: string) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1]! : fallback;
};
const kind = option('kind', 'web');
if (kind !== 'web' && kind !== 'native') {
  console.error('--kind is web or native.');
  process.exit(1);
}
const dir = option('dir', 'src/team');
const registerFrom = kind === 'web' ? '@garage/components-web' : '@garage/components-native';
/** The nearest node_modules/@garage-teams, here or above (a workspace keeps its packages at the top). */
function findScope(): string | undefined {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const scope = join(dir, 'node_modules', '@garage-teams');
    if (existsSync(scope)) return scope;
    if (dirname(dir) === dir) return undefined;
  }
}
const scope = findScope();
const teams = scope ? readdirSync(scope).filter((name) => !name.startsWith('.')).sort() : [];

const lines = [
  "// Made by garage-team-components from the @garage-teams/* packages installed in this app. Do not edit.",
  `import { registerComponent } from '${registerFrom}';`,
  ...teams.map((team, i) => `import { components as team${i} } from '@garage-teams/${team}/${kind}';`),
  ...teams.map((_, i) => `for (const [type, Component] of Object.entries(team${i})) registerComponent(type, Component as never);`),
  'export {};',
  '',
];
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.ts'), lines.join('\n'));
console.log(`${kind}: ${teams.length} team package${teams.length === 1 ? '' : 's'} registered in ${join(dir, 'index.ts')}${teams.length ? ` (${teams.join(', ')})` : ''}`);
