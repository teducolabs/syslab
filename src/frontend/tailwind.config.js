import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url)).replace(/\\/g, '/');
const sources = ['components', 'pages', 'catalog', 'diagram', 'hooks', 'services', 'simulation', 'stores', 'templates', 'utils', 'seo'];

/** @type {import('tailwindcss').Config} */
export default {
  content: [`${root}/index.html`, `${root}/*.tsx`, ...sources.map((dir) => `${root}/${dir}/**/*.{ts,tsx}`)],
  theme: {
    extend: {
      colors: {
        canvas: '#f7f8fa',
        surface: '#ffffff',
        'surface-hover': '#f3f4f6',
        border: '#e5e7eb',
        ink: '#111827',
        muted: '#6b7280',
        primary: '#2563eb',
        'primary-hover': '#1d4ed8',
        // SysLab brand palette (see docs/BRANDING.md)
        brand: { navy: '#07152F', blue: '#2563EB', cyan: '#06B6D4', purple: '#8B5CF6' },
      },
      fontFamily: {
        // PingFang / YaHei cover Chinese text without downloading a CJK web font
        sans: ['Inter', 'system-ui', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        float: '0 1px 2px rgba(16,24,40,0.04), 0 8px 24px -6px rgba(16,24,40,0.12)',
      },
    },
  },
};
