/** One live screen in one environment: its version there, and the hash that says what is in it. */
export interface LiveEntry {
  key: string;
  version: number;
  hash: string;
}

export interface DiffLine {
  key: string;
  status: 'same' | 'changed' | 'only-from' | 'only-to';
  from?: LiveEntry;
  to?: LiveEntry;
}

/** Version numbers differ between environments; hashes do not. Same hash means same screen. */
export function diffLive(from: readonly LiveEntry[], to: readonly LiveEntry[]): DiffLine[] {
  const a = new Map(from.map((entry) => [entry.key, entry]));
  const b = new Map(to.map((entry) => [entry.key, entry]));
  return [...new Set([...a.keys(), ...b.keys()])].sort().map((key): DiffLine => {
    const x = a.get(key);
    const y = b.get(key);
    if (x && y) return { key, status: x.hash === y.hash ? 'same' : 'changed', from: x, to: y };
    return x ? { key, status: 'only-from', from: x } : { key, status: 'only-to', to: y! };
  });
}

/** The screens a promotion copies: those the target lacks or has differently. Nothing the source lacks is touched. */
export const planPromotion = (source: readonly LiveEntry[], target: readonly LiveEntry[]): string[] =>
  diffLive(source, target).filter((line) => line.status === 'changed' || line.status === 'only-from').map((line) => line.key);
