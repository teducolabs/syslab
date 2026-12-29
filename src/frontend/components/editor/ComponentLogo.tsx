import React from 'react';
import { getKind, type CatalogComponent, type ComponentKindId, type KindRole } from '../../catalog';
import { BrandGlyph } from '../../catalog/brandIcons';
import { getLogo } from '../../catalog/logos';

/** Fill of the standard symbols by kind role */
const ROLE_FILL: Record<KindRole, string> = {
  source: '#d0bfff',
  router: '#ffec99',
  compute: '#a5d8ff',
  data: '#b2f2bb',
  messaging: '#fcc2d7',
  external: '#e9ecef',
};

interface SymbolPaths {
  outline: string;
  details?: string;
}

const CYLINDER = 'M14,20 C14,4 86,4 86,20 V80 C86,96 14,96 14,80 Z';
const GLOBE: SymbolPaths = {
  outline: 'M50,8 A42,42 0 1 1 49.9,8 Z',
  details: 'M8,50 H92 M50,8 V92 M50,8 C24,30 24,70 50,92 M50,8 C76,30 76,70 50,92',
};
const PERSON: SymbolPaths = { outline: 'M50,8 A15,15 0 1 1 49.9,8 Z M20,90 C20,56 34,46 50,46 C66,46 80,56 80,90 Z' };
const PHONE: SymbolPaths = { outline: 'M30,8 H70 V92 H30 Z', details: 'M30,20 H70 M30,78 H70 M48,85 H52' };
const SCREEN: SymbolPaths = { outline: 'M8,14 H92 V72 H8 Z', details: 'M8,28 H92 M36,88 H64 M50,72 V88' };
const SERVER_RACK: SymbolPaths = {
  outline: 'M14,8 H86 V92 H14 Z',
  details: 'M14,36 H86 M14,64 H86 M24,22 H46 M24,50 H46 M24,78 H46 M74,22 H76 M74,50 H76 M74,78 H76',
};
const DATABASE: SymbolPaths = { outline: CYLINDER, details: 'M14,20 C14,36 86,36 86,20 M14,41 C14,56 86,56 86,41 M14,61 C14,76 86,76 86,61' };
const PIPE: SymbolPaths = {
  outline: 'M14,28 H86 C99,28 99,72 86,72 H14 C1,72 1,28 14,28 Z',
  details: 'M86,28 C73,28 73,72 86,72 M22,40 H34 V60 H22 Z M42,40 H54 V60 H42 Z',
};

/** The usual diagram symbol of each kind, on a 100 x 100 grid. Traffic sources depend on the entry, see symbolOf. */
const SYMBOLS: Record<Exclude<ComponentKindId, 'trafficSource'>, SymbolPaths> = {
  dns: GLOBE,
  cdn: GLOBE,
  loadBalancer: {
    outline: GLOBE.outline,
    details: 'M20,50 H44 M44,50 L70,28 M44,50 H76 M44,50 L70,72 M60,27 L71,27 L69,38 M68,44 L77,50 L68,56 M69,62 L71,73 L60,73',
  },
  apiGateway: { outline: 'M26,12 H74 L94,50 L74,88 H26 L6,50 Z', details: 'M40,34 L28,50 L40,66 M60,34 L72,50 L60,66 M54,30 L46,70' },
  server: SERVER_RACK,
  serverGroup: SERVER_RACK,
  worker: {
    outline:
      'M43,8 H57 L60,20 L71,25 L82,18 L91,30 L83,40 L85,50 L94,58 L88,72 L75,71 L67,79 L67,91 L52,94 L46,83 L35,80 L24,87 L13,76 L19,65 L16,54 L6,47 L10,33 L22,33 L31,24 L30,13 Z',
    details: 'M50,35 A15,15 0 1 1 49.9,35',
  },
  serverlessFunction: { outline: 'M12,12 H88 V88 H12 Z', details: 'M36,28 H44 L66,74 H72 M52,46 L36,74' },
  relationalDb: DATABASE,
  documentDb: DATABASE,
  wideColumnDb: DATABASE,
  keyValueDb: { outline: CYLINDER, details: 'M14,20 C14,36 86,36 86,20 M30,52 H44 M54,52 H72 M30,68 H44 M54,68 H72' },
  cache: {
    outline: 'M8,26 H92 V68 H8 Z',
    details:
      'M18,36 H32 V56 H18 Z M43,36 H57 V56 H43 Z M68,36 H82 V56 H68 Z M16,68 V80 M28,68 V80 M40,68 V80 M52,68 V80 M64,68 V80 M76,68 V80 M86,68 V80',
  },
  queue: PIPE,
  pubSub: PIPE,
  eventStream: {
    outline: 'M4,14 H96 V86 H4 Z',
    details: 'M4,38 H96 M4,62 H96 M24,14 V38 M44,14 V38 M64,14 V38 M24,38 V62 M44,38 V62 M24,62 V86 M44,62 V86 M64,62 V86 M80,62 V86',
  },
  objectStorage: { outline: 'M10,20 L22,86 C26,94 74,94 78,86 L90,20 C90,8 10,8 10,20 Z', details: 'M10,20 C10,32 90,32 90,20' },
  searchEngine: { outline: 'M42,10 A32,32 0 1 1 41.9,10 Z', details: 'M65,66 L90,91' },
  analytics: { outline: 'M12,56 H30 V88 H12 Z M41,34 H59 V88 H41 Z M70,12 H88 V88 H70 Z', details: 'M4,88 H96' },
  externalApi: { outline: 'M26,80 C6,80 2,54 20,48 C18,28 42,18 54,32 C68,22 86,34 82,50 C100,56 96,80 78,80 Z' },
};

function symbolOf({ kind, icon }: CatalogComponent): SymbolPaths {
  if (kind !== 'trafficSource') return SYMBOLS[kind];
  return !icon ? PERSON : icon === 'Smartphone' ? PHONE : SCREEN;
}

/** The product's own logo, shown whole and unaltered; generic components get the standard symbol of their kind */
export const ComponentLogo: React.FC<{ component: CatalogComponent; size: number }> = ({ component, size }) => {
  const logo = getLogo(component.id);
  if (logo?.type === 'image') {
    return <img src={logo.url} alt="" draggable={false} className="object-contain" style={{ width: size, height: size }} />;
  }
  if (logo) {
    return (
      <span className="block [&>svg]:h-full [&>svg]:w-full" style={{ width: size, height: size }}>
        <BrandGlyph icon={logo.icon} />
      </span>
    );
  }
  const { outline, details } = symbolOf(component);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke="#334155" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" className="overflow-visible" aria-hidden>
      <path d={outline} fill={ROLE_FILL[getKind(component.kind).role]} />
      {details && <path d={details} />}
    </svg>
  );
};
