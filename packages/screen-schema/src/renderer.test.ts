import { describe, expect, it } from 'vitest';
import { compareVersions, RENDERER_VERSION, SUPPORTED_RENDERERS } from './renderer.js';
import { componentTable } from './components.js';
import { minRendererFor, specFor } from './screen.js';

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

  it('sends a newer component with a fallback to every supported app, each drawing what it knows', () => {
    // A component newer than the oldest supported renderer either has a fallback (shown here) or raises the
    // version an app needs, and the registry gives an older app an older version of the screen (registry tests).
    const table = componentTable();
    const oldest = SUPPORTED_RENDERERS[0];
    const newer = Object.entries(table).filter(([, c]) => compareVersions(c.since, oldest) > 0 && c.fallback);
    expect(newer.length, 'a newer component with a fallback, to test with').toBeGreaterThan(0);
    const elements = Object.fromEntries(newer.map(([type, c]) => [type, { type, props: {}, fallback: c.fallback }]));
    const layout = { root: newer[0]![0], elements } as never;
    // With their fallbacks, these elements need nothing newer than the oldest supported renderer.
    expect(minRendererFor(layout, table)).toBe(oldest);
    for (const renderer of SUPPORTED_RENDERERS) {
      const drawn = specFor(layout, renderer, table) as { elements: Record<string, { type: string }> };
      for (const [id, element] of Object.entries(drawn.elements)) {
        expect(compareVersions(table[element.type]!.since, renderer), `${id} on renderer ${renderer}`).toBeLessThanOrEqual(0);
      }
      // The newest app draws the components themselves, not their fallbacks.
      if (renderer === RENDERER_VERSION) expect(Object.values(drawn.elements).map((e) => e.type).sort()).toEqual(newer.map(([t]) => t).sort());
    }
  });
});
