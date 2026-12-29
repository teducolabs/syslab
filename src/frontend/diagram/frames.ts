// Frames drawn behind the nodes: VPC, availability zones, subnets, Kubernetes cluster and namespaces.
// They are computed from the nodes placed in them, so they are never stored or resized by hand.
import { ZONES, type ZoneId } from '../simulation/types';
import type { ClusterPlacement, NetworkId } from './model';

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface PlacedBox extends Box, ClusterPlacement {
  zone?: ZoneId;
  network?: NetworkId;
}

export type FrameKind = 'vpc' | 'zone' | 'public' | 'private' | 'cluster' | 'namespace';

export interface Frame extends Box {
  id: string;
  kind: FrameKind;
  label: string;
}

const PADDING = 18;
/** Differs from PADDING so a cluster around whole subnets does not draw its border on top of theirs */
const CLUSTER_PADDING = 12;
const TITLE_HEIGHT = 20;

export function unionOf(boxes: Box[]): Box {
  return {
    left: Math.min(...boxes.map((b) => b.left)),
    top: Math.min(...boxes.map((b) => b.top)),
    right: Math.max(...boxes.map((b) => b.right)),
    bottom: Math.max(...boxes.map((b) => b.bottom)),
  };
}

function frameAround(id: string, kind: FrameKind, label: string, content: Box[], padding = PADDING): Frame {
  const box = unionOf(content);
  return { id, kind, label, left: box.left - padding, top: box.top - padding - TITLE_HEIGHT, right: box.right + padding, bottom: box.bottom + padding };
}

/** The value shared by all nodes, else undefined */
const shared = <T,>(values: T[]): T | undefined => (values.every((v) => v === values[0]) ? values[0] : undefined);

/** A cluster or namespace frame takes the place all its nodes share, so that subnet or zone is drawn around it */
function clusterFrames(nodes: PlacedBox[]): Array<Frame & Pick<PlacedBox, 'zone' | 'network'>> {
  const inCluster = nodes.filter((n) => n.cluster);
  if (inCluster.length === 0) return [];
  const place = (members: PlacedBox[]) => {
    const zone = shared(members.map((n) => n.zone));
    const oneZone = members.every((n) => n.zone === zone);
    // Across subnets or zones only the VPC can hold the frame
    const network = (oneZone ? shared(members.map((n) => n.network)) : undefined) ?? (members.some((n) => n.network) ? ('vpc' as const) : undefined);
    return { zone, network };
  };
  const names = [...new Set(inCluster.flatMap((n) => n.namespace ?? []))].sort();
  const namespaces = names.map((name) => {
    const members = inCluster.filter((n) => n.namespace === name);
    return { ...frameAround(`namespace-${name}`, 'namespace', `Namespace: ${name}`, members, CLUSTER_PADDING), ...place(members) };
  });
  const cluster = frameAround('cluster', 'cluster', 'Kubernetes cluster', [...inCluster, ...namespaces], CLUSTER_PADDING);
  return [{ ...cluster, ...place(inCluster) }, ...namespaces];
}

/**
 * Outermost first, so inner frames are drawn on top: VPC > availability zone > subnet > cluster > namespace.
 * A cluster that spans zones or subnets crosses their frames.
 * As on AWS a subnet lives in one zone, so public nodes in zones A and B get two public subnets.
 */
export function placementFrames(placed: PlacedBox[]): Frame[] {
  const clusters = clusterFrames(placed);
  const nodes: PlacedBox[] = [...placed, ...clusters];
  const subnets: Frame[] = [];
  const zones: Frame[] = [];
  const inVpc: Box[] = nodes.filter((n) => n.network);

  for (const zone of [undefined, ...ZONES]) {
    const members = nodes.filter((n) => n.zone === zone);
    const own: Frame[] = [];
    for (const [network, label] of [['public', 'Public subnet'], ['private', 'Private subnet']] as const) {
      const inside = members.filter((n) => n.network === network);
      if (inside.length > 0) own.push(frameAround(`${network}-${zone ?? 'any'}`, network, label, inside));
    }
    subnets.push(...own);
    inVpc.push(...own);
    if (!zone || members.length === 0) continue;
    const frame = frameAround(`zone-${zone}`, 'zone', `Availability zone ${zone.toUpperCase()}`, [...members, ...own]);
    zones.push(frame);
    if (members.some((n) => n.network)) inVpc.push(frame);
  }

  return [...(inVpc.length > 0 ? [frameAround('vpc', 'vpc', 'VPC', inVpc)] : []), ...zones, ...subnets, ...clusters.map(({ id, kind, label, left, top, right, bottom }) => ({ id, kind, label, left, top, right, bottom }))];
}
