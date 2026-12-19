import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Contract } from './check.js';

let cached: Contract[] | undefined;

/** Every contract in the package that was built: core and all teams. */
export function loadContracts(): Contract[] {
  if (cached) return cached;
  for (const where of ['./contracts.json', '../dist/contracts.json']) {
    const file = fileURLToPath(new URL(where, import.meta.url));
    if (existsSync(file)) return (cached = JSON.parse(readFileSync(file, 'utf8')) as Contract[]);
  }
  throw new Error('@garage/contracts has no contracts.json; build the package first.');
}
