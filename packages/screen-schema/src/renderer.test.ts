import { describe, expect, it } from 'vitest';
import { compareVersions, RENDERER_VERSION, SUPPORTED_RENDERERS } from './renderer.js';

// Web, mobile and the screens release on their own, so an app that has not been updated yet still asks for
// screens. The rule is: the renderer of today and the one before it are both supported, and a screen is only
// shown to an app that can draw it (the registry picks the newest version the app's renderer supports).
describe('which renderers are supported', () => {
  it('includes the renderer of today', () => {
    expect(SUPPORTED_RENDERERS).toContain(RENDERER_VERSION);
  });

  it('includes the renderer before it, so an app one release behind keeps working', () => {
    expect(SUPPORTED_RENDERERS.length).toBeGreaterThanOrEqual(2);
    const sorted = [...SUPPORTED_RENDERERS].sort(compareVersions);
    expect(sorted.at(-1)).toBe(RENDERER_VERSION);
    expect(compareVersions(sorted.at(-2)!, RENDERER_VERSION)).toBeLessThan(0);
  });

  it('is listed oldest first, with no repeats', () => {
    expect([...SUPPORTED_RENDERERS]).toEqual([...SUPPORTED_RENDERERS].sort(compareVersions));
    expect(new Set(SUPPORTED_RENDERERS).size).toBe(SUPPORTED_RENDERERS.length);
  });

  it('compares versions as numbers, not as text', () => {
    expect(compareVersions('1.10.0', '1.9.0')).toBeGreaterThan(0);
    expect(compareVersions('1.1.0', '1.1.0')).toBe(0);
  });
});
