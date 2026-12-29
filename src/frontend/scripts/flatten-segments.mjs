// Next.js static export on Windows writes the prefetch files as nested folders (__next.a/b/__PAGE__.txt), while the
// browser asks for one flat name (__next.a.b.__PAGE__.txt). Flatten them; a no-op where the names are already flat.
import { readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../out');
const entries = await readdir(out, { recursive: true, withFileTypes: true });

const nested = new Set();
for (const entry of entries) {
  if (!entry.isFile()) continue;
  const parts = path.relative(out, path.join(entry.parentPath, entry.name)).split(path.sep);
  const start = parts.findIndex((part) => part.startsWith('__next.'));
  if (start === -1 || start === parts.length - 1) continue;
  const folder = path.join(out, ...parts.slice(0, start));
  await rename(path.join(out, ...parts), path.join(folder, parts.slice(start).join('.')));
  nested.add(path.join(folder, parts[start]));
}

await Promise.all([...nested].map((dir) => rm(dir, { recursive: true })));
