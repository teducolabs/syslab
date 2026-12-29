import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The catalog shared with the backend lives in src/shared, outside the frontend folder
const src = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** @type {import('next').NextConfig} */
export default {
  // Plain static files in out/: served by nginx, no Node server
  output: 'export',
  // Every page is a folder with an index.html, which keeps the public URLs ending in "/"
  trailingSlash: true,
  turbopack: { root: src },
  // Agent instructions live in AGENTS.md at the repository root; stop `next dev` recreating one here
  agentRules: false,
  experimental: { globalNotFound: true, agentUpgrade: false },
};
