import { readdirSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export function pruneOldReports(dir, days) {
  if (!(days > 0)) throw new RangeError('days must be a positive number');
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).mtimeMs < cutoff) rmSync(path);
  }
}
