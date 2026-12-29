// ============================================
// Catalog types - match src/shared/catalog/*.json
// This is the single source of truth for behavior kinds and the component catalog.
// The backend has a matching enum: SystemDesign.Domain.Enums.ComponentKind
// ============================================

/** Behavior kind of a component. The simulation engine only cares about kind, not the product name. */
export const COMPONENT_KIND_IDS = [
  'trafficSource',
  'dns',
  'cdn',
  'loadBalancer',
  'apiGateway',
  'server',
  'serverGroup',
  'worker',
  'serverlessFunction',
  'relationalDb',
  'documentDb',
  'keyValueDb',
  'wideColumnDb',
  'cache',
  'queue',
  'pubSub',
  'eventStream',
  'objectStorage',
  'searchEngine',
  'analytics',
  'externalApi',
  'supportTool',
] as const;

export type ComponentKindId = (typeof COMPONENT_KIND_IDS)[number];

/** Kinds the engine has a model for. Support tools (monitoring, CI, secrets) are drawn but carry no user requests. */
export type SimulatedKindId = Exclude<ComponentKindId, 'supportTool'>;

/** General role of the kind in the request flow */
export type KindRole = 'source' | 'router' | 'compute' | 'data' | 'messaging' | 'external' | 'support';

/** Legacy category (5 groups) - kept for reading old diagrams */
export type LegacyCategory = 'Entry Point' | 'Traffic Manager' | 'Compute' | 'Storage' | 'Middleware';

/** Definition of a resource parameter. All parameters are numeric so the backend maps them directly to Dictionary<string, double>. */
export interface ParamDefinition {
  key: string;
  label: string;
  /** Display group in the panel: Compute, Memory, Limits, Scaling, Load, General */
  group: string;
  default: number;
  min: number;
  max?: number;
  step?: number;
  unit?: string;
  integer?: boolean;
  /** Shown directly on the node card */
  headline?: boolean;
  help?: string;
  /** A fixed set of choices shown as a dropdown; the stored value is still a number */
  options?: Array<{ value: number; label: string }>;
}

export interface KindDefinition {
  id: ComponentKindId;
  label: string;
  role: KindRole;
  legacyCategory: LegacyCategory;
  /** Lucide icon name; not drawn by the editor, which uses ComponentLogo */
  icon: string;
  params: ParamDefinition[];
}

export interface CatalogGroup {
  id: string;
  label: string;
}

export interface CatalogSection {
  id: string;
  label: string;
}

/** A library entry: specific product name + kind + default overrides */
export interface CatalogComponent {
  id: string;
  /** Product name only, without brackets: "NestJS", not "Node.js (NestJS)" */
  label: string;
  /** Extra words the library search matches, e.g. "Node.js" for NestJS */
  keywords?: string;
  kind: ComponentKindId;
  group: string;
  section: string;
  /** Which client symbol ComponentLogo draws; only used by traffic sources */
  icon?: string;
  params?: Record<string, number>;
}

/** Parameter values of a node: key -> number */
export type ParamValues = Record<string, number>;

/** MIME type for drag-and-drop data from the library: the value is the catalog entry id */
export const LIBRARY_DRAG_MIME = 'application/x-sdp-component';
