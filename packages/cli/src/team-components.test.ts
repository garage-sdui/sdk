import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = join(__dirname, '..', 'dist', 'team-components.js');
let dir = '';
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function appWith(teams: string[]) {
  dir = mkdtempSync(join(tmpdir(), 'teams-'));
  for (const t of teams) mkdirSync(join(dir, 'node_modules', '@garage-teams', t), { recursive: true });
  return dir;
}
const run = (cwd: string, ...args: string[]) => execFileSync('node', [script, ...args], { cwd, encoding: 'utf8' });

describe('garage-team-components', () => {
  it('registers every installed team package for the web app', () => {
    const app = appWith(['vehicles', 'upkeep']);
    run(app, '--kind', 'web', '--dir', 'src/team');
    const out = readFileSync(join(app, 'src/team/index.ts'), 'utf8');
    expect(out).toContain("from '@garage/components-web'");
    expect(out).toContain("import { components as team0 } from '@garage-teams/upkeep/web'");
    expect(out).toContain("import { components as team1 } from '@garage-teams/vehicles/web'");
  });

  it('registers for the phone app from the native entry', () => {
    const app = appWith(['vehicles']);
    run(app, '--kind', 'native', '--dir', 'src/team');
    const out = readFileSync(join(app, 'src/team/index.ts'), 'utf8');
    expect(out).toContain("from '@garage/components-native'");
    expect(out).toContain("'@garage-teams/vehicles/native'");
  });

  it('finds the packages in a folder above, as in a workspace', () => {
    const top = appWith(['vehicles']);
    const app = join(top, 'apps', 'studio');
    mkdirSync(app, { recursive: true });
    run(app, '--kind', 'web');
    expect(readFileSync(join(app, 'src/team/index.ts'), 'utf8')).toContain("'@garage-teams/vehicles/web'");
  });

  it('writes an empty file when no team has published components', () => {
    const app = appWith([]);
    writeFileSync(join(app, 'package.json'), '{}');
    run(app, '--kind', 'web');
    expect(readFileSync(join(app, 'src/team/index.ts'), 'utf8')).toContain('export {};');
    expect(readFileSync(join(app, 'src/team/types.ts'), 'utf8')).toContain('TEAM_COMPONENTS: readonly string[] = [];');
  });

  it('lists the component ids the installed packages declare, for the app to send with its requests', () => {
    const app = appWith(['vehicles', 'upkeep', 'parts']);
    const scope = join(app, 'node_modules', '@garage-teams');
    writeFileSync(join(scope, 'vehicles', 'ids.json'), JSON.stringify(['vehicles.VinCard.v1', 'vehicles.PlateBadge.v1']));
    writeFileSync(join(scope, 'upkeep', 'ids.json'), JSON.stringify(['upkeep.ServiceTimeline.v1']));
    run(app, '--kind', 'web');
    expect(readFileSync(join(app, 'src/team/types.ts'), 'utf8')).toContain('TEAM_COMPONENTS: readonly string[] = ["upkeep.ServiceTimeline.v1","vehicles.PlateBadge.v1","vehicles.VinCard.v1"];');
  });
});
