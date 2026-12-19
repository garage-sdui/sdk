import { describe, expect, it } from 'vitest';
import { compareVersions, RENDERER_VERSION, SUPPORTED_RENDERERS } from './renderer.js';
import { componentTable } from './components.js';
import { hasFromList, minRendererFor, specFor } from './screen.js';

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

// An app says which components it contains. What it names decides; an app that names nothing is judged by its
// renderer version, as every app was before apps sent a list.
describe('the component list an app sends', () => {
  const table = componentTable();
  type Out = { elements: Record<string, { type: string; props: Record<string, unknown>; fallback?: { type: string } }> };
  const layout = { root: 'a', elements: { a: { type: 'Details', props: { summary: 'More' }, children: ['b'] }, b: { type: 'vehicles.VinCard', props: { vin: 'X' } } } } as never;
  const drawn = (renderer: string, has?: ReturnType<typeof hasFromList>) => (specFor(layout, renderer, table, has) as Out).elements;

  it('list decides when sent', () => {
    const out = drawn('1.1.0', hasFromList(['core.Card.v1', 'core.Text.v1']));
    expect(out.a!.type).toBe('Card');
    expect(out.b!.type).toBe('Text');
    const all = drawn('1.1.0', hasFromList(['core.Details.v1', 'core.Text.v1', 'vehicles.VinCard.v1']));
    expect(all.a!.type).toBe('Details');
    expect(all.b!.type).toBe('vehicles.VinCard');
    expect(all.b!.fallback?.type).toBe('Text');
  });

  it('a core component missing from the list falls back even for a new renderer', () => {
    expect(drawn('9.9.9', hasFromList(['core.Card.v1', 'core.Text.v1'])).a!.type).toBe('Card');
  });

  it("old app without a list gets today's layout", () => {
    const old = drawn('1.0.0');
    expect(old.a!.type).toBe('Card');
    expect(old.b!.type).toBe('Text');
    const current = drawn('1.1.0');
    expect(current.a!.type).toBe('Details');
    expect(current.b!.type).toBe('vehicles.VinCard');
    expect(current.b!.fallback?.type).toBe('Text');
  });

  it('an older app that names team components by bare name is still understood', () => {
    expect(drawn('1.1.0', hasFromList(undefined, ['VinCard'])).b!.type).toBe('vehicles.VinCard');
    expect(drawn('1.1.0', hasFromList(undefined, ['Other'])).b!.type).toBe('Text');
    expect(drawn('1.1.0', hasFromList(undefined, ['Other'])).a!.type).toBe('Details');
  });

  it('any spelling of a component name is the same component', () => {
    const spelled = { root: 'b', elements: { b: { type: 'vehicles.VinCard.v1', props: { vin: 'X' } } } } as never;
    const out = specFor(spelled, '1.1.0', table, hasFromList(['core.Text.v1', 'vehicles.VinCard.v1'])) as Out;
    expect(out.elements.b!.type).toBe('vehicles.VinCard.v1');
    const without = specFor(spelled, '1.1.0', table, hasFromList(['core.Text.v1'])) as Out;
    expect(without.elements.b!.type).toBe('Text');
  });
});
