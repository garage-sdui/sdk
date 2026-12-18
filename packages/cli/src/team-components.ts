#!/usr/bin/env node
// Brings the components that teams publish (the @garage-teams/* packages installed in this app) into the app.
// Run before a build. Writes <dir>/index.ts, which registers every component under the type name the team's
// components file gives it, and <dir>/types.ts, the list of those type names. The app sends that list with each
// screen request, so the server sends a team component only to an app that has it. types.ts imports no
// component code, so server code can use it too.
//   garage-team-components --kind web --dir src/team
//   garage-team-components --kind native --dir src/team
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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
/** The type names a team package's components file lists. */
function typesOf(team: string): string[] {
  const file = join(scope!, team, 'components.json');
  if (!existsSync(file)) return [];
  const list = JSON.parse(readFileSync(file, 'utf8')) as { type?: unknown }[];
  return Array.isArray(list) ? list.map((c) => c.type).filter((t): t is string => typeof t === 'string') : [];
}
const types = [...new Set(teams.flatMap(typesOf))].sort();

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'types.ts'), [
  '// Made by garage-team-components from the @garage-teams/* packages installed in this app. Do not edit.',
  '/** The team components this app was built with. Sent as ctx.teamComponents with each screen request. */',
  `export const TEAM_COMPONENTS: readonly string[] = ${JSON.stringify(types)};`,
  '',
].join('\n'));
writeFileSync(join(dir, 'index.ts'), lines.join('\n'));
console.log(`${kind}: ${teams.length} team package${teams.length === 1 ? '' : 's'} registered in ${join(dir, 'index.ts')}${teams.length ? ` (${teams.join(', ')}; components: ${types.join(', ') || 'none'})` : ''}`);
