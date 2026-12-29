import { describe, expect, it } from 'vitest';
import { COMPONENTS } from './index';
import { getLogo } from './logos';

/** Without a logo the canvas draws the standard symbol of the kind */
const WITHOUT_LOGO = new Set([
  // Not the product of one vendor
  'web-browser', 'iot-devices', 'desktop-app', 'smart-tv', 'partner-api-clients', 'web-crawlers',
  // No usable logo file found yet; the Azure package has no plain Entra ID icon (see assets/cloud-icons/README.md)
  'proxysql', 'azure-entra-id', 'tencent-cvm', 'confluent-cloud',
]);

describe('logos', () => {
  it('every product in the catalog has a logo, apart from the known exceptions', () => {
    const missing = COMPONENTS.filter((c) => c.group !== 'basics' && !getLogo(c.id)).map((c) => c.id);
    expect(new Set(missing)).toEqual(WITHOUT_LOGO);
  });

  it('the basics stay generic', () => {
    expect(COMPONENTS.filter((c) => c.group === 'basics' && getLogo(c.id)).map((c) => c.id)).toEqual([]);
  });

  it('an official vendor icon wins over a one-color brand glyph', () => {
    expect(getLogo('gcp-bigquery')).toMatchObject({ type: 'image' });
    expect(getLogo('postgresql')).toMatchObject({ type: 'image' });
  });

  it('unknown components have no logo', () => {
    expect(getLogo('no-such-component')).toBeUndefined();
    expect(getLogo(undefined)).toBeUndefined();
  });
});
