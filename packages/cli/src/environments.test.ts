import { describe, expect, it } from 'vitest';
import { diffLive, planPromotion, type LiveEntry } from './promote.js';
import { firstArgument, provenanceFrom, resolveEnv } from './environments.js';

const e = (key: string, hash: string, version = 1): LiveEntry => ({ key, version, hash });

describe('what differs between two environments', () => {
  const dev = [e('vehicles.detail', 'sha256:b', 3), e('vehicles.list', 'sha256:a', 2), e('vehicles.new', 'sha256:n')];
  const staging = [e('vehicles.detail', 'sha256:old', 2), e('vehicles.list', 'sha256:a', 1), e('vehicles.gone', 'sha256:g')];

  it('diffLive says same, changed, and only in one', () => {
    expect(diffLive(dev, staging)).toEqual([
      { key: 'vehicles.detail', status: 'changed', from: dev[0], to: staging[0] },
      { key: 'vehicles.gone', status: 'only-to', to: staging[2] },
      { key: 'vehicles.list', status: 'same', from: dev[1], to: staging[1] },
      { key: 'vehicles.new', status: 'only-from', from: dev[2] },
    ]);
  });

  it('planPromotion copies only what is changed or missing', () => {
    expect(planPromotion(dev, staging)).toEqual(['vehicles.detail', 'vehicles.new']);
  });

  it('planPromotion copies nothing when every hash matches', () => {
    expect(planPromotion(staging.slice(1, 2), [e('vehicles.list', 'sha256:a', 9)])).toEqual([]);
    expect(planPromotion([], staging)).toEqual([]);
  });
});

describe('where an environment is', () => {
  const config = { environments: { dev: 'http://dev.example/screens', prod: 'http://prod.example/screens' } };

  it('reads the address from the config, and lets a variable override it', () => {
    expect(resolveEnv('dev', config, {})).toEqual({ name: 'dev', screens: 'http://dev.example/screens', identity: undefined });
    expect(resolveEnv('dev', config, { GARAGE_ENV_DEV_URL: 'http://x', GARAGE_ENV_DEV_IDENTITY_URL: 'http://id' })).toEqual({ name: 'dev', screens: 'http://x', identity: 'http://id' });
  });

  it('refuses an environment that is not named, or has no address', () => {
    expect(() => resolveEnv('moon', config, {})).toThrow(/dev, staging, prod/);
    expect(() => resolveEnv('staging', config, {})).toThrow(/staging/);
    expect(resolveEnv('staging', config, { GARAGE_ENV_STAGING_URL: 'http://s' }).screens).toBe('http://s');
  });
});

describe('where a release came from', () => {
  const none = () => undefined;
  it('reads a GitHub run', () => {
    expect(provenanceFrom({ GITHUB_REPOSITORY: 'acme/vehicles', GITHUB_SHA: 'abc1234def', GITHUB_REF: 'refs/pull/7/merge' }, none)).toEqual({ repo: 'acme/vehicles', commit: 'abc1234def', pr: 7 });
    expect(provenanceFrom({ GITHUB_REPOSITORY: 'acme/vehicles', GITHUB_SHA: 'abc1234def', GITHUB_REF: 'refs/heads/main' }, none)).toEqual({ repo: 'acme/vehicles', commit: 'abc1234def' });
  });
  it('else asks git, for an https or an ssh remote', () => {
    const git = (remote: string) => (args: string[]) => (args[0] === 'rev-parse' ? '0123abc4567' : remote);
    expect(provenanceFrom({}, git('https://github.com/acme/vehicles.git'))).toEqual({ repo: 'acme/vehicles', commit: '0123abc4567' });
    expect(provenanceFrom({}, git('git@github.com:acme/vehicles.git'))).toEqual({ repo: 'acme/vehicles', commit: '0123abc4567' });
  });
  it('is nothing when it cannot be known', () => {
    expect(provenanceFrom({}, none)).toBeUndefined();
    expect(provenanceFrom({}, () => 'not a remote')).toBeUndefined();
  });
});

describe('the screen or module a command is about', () => {
  const valued = ['from', 'to', 'env', 'percent', 'rollout'];
  it('is the first word that is not a flag or a flag value, wherever it stands', () => {
    expect(firstArgument(['promote', '--from', 'dev', '--to', 'staging', 'vehicles.help'], valued)).toBe('vehicles.help');
    expect(firstArgument(['promote', 'vehicles', '--from', 'dev', '--to', 'staging'], valued)).toBe('vehicles');
    expect(firstArgument(['rollback', 'vehicles.detail', '--env', 'prod'], valued)).toBe('vehicles.detail');
  });
  it('is nothing when there is none, and a flag without a value does not swallow the next word', () => {
    expect(firstArgument(['diff', '--from', 'dev', '--to', 'prod'], valued)).toBeUndefined();
    expect(firstArgument(['promote', '--dry-run', 'vehicles'], valued)).toBe('vehicles');
  });
});
