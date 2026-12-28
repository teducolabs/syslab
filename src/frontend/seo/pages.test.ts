import { describe, expect, it } from 'vitest';
import { TEMPLATES } from '../templates/templates';
import { findPage, PUBLIC_PAGES } from './pages';
import { TEMPLATES_ZH } from './templates.zh';

describe('public pages', () => {
  it('has Chinese text matching every template', () => {
    for (const template of TEMPLATES) {
      const zh = TEMPLATES_ZH[template.id];
      expect(zh, template.id).toBeDefined();
      expect(zh.watch.length, template.id).toBe(template.watch.length);
      expect(zh.tryNext.length, template.id).toBe(template.tryNext.length);
    }
  });

  it('gives every page a unique path and title', () => {
    expect(new Set(PUBLIC_PAGES.map((p) => p.path)).size).toBe(PUBLIC_PAGES.length);
    expect(new Set(PUBLIC_PAGES.map((p) => p.title)).size).toBe(PUBLIC_PAGES.length);
  });

  it('finds pages with or without a trailing slash, and not app screens', () => {
    expect(findPage('/zh')?.path).toBe('/zh/');
    expect(findPage('/templates/retry-storm')?.path).toBe('/templates/retry-storm/');
    expect(findPage('/editor')).toBeUndefined();
  });
});
