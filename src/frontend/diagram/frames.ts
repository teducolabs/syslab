// Frames drawn behind the nodes: VPC, availability zones and subnets.
// They are computed from the nodes placed in them, so they are never stored or resized by hand.
import { ZONES, type ZoneId } from '../simulation/types';
import type { NetworkId } from './model';

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface PlacedBox extends Box {
  zone?: ZoneId;
  network?: NetworkId;
}

export type FrameKind = 'vpc' | 'zone' | 'public' | 'private';

export interface Frame extends Box {
  id: string;
  kind: FrameKind;
  label: string;
}

const PADDING = 18;
const TITLE_HEIGHT = 20;

export function unionOf(boxes: Box[]): Box {
  return {
    left: Math.min(...boxes.map((b) => b.left)),
    top: Math.min(...boxes.map((b) => b.top)),
    right: Math.max(...boxes.map((b) => b.right)),
    bottom: Math.max(...boxes.map((b) => b.bottom)),
  };
}

function frameAround(id: string, kind: FrameKind, label: string, content: Box[]): Frame {
  const box = unionOf(content);
  return { id, kind, label, left: box.left - PADDING, top: box.top - PADDING - TITLE_HEIGHT, right: box.right + PADDING, bottom: box.bottom + PADDING };
}

/**
 * Outermost first, so inner frames are drawn on top: VPC > availability zone > subnet.
 * As on AWS a subnet lives in one zone, so public nodes in zones A and B get two public subnets.
 */
export function placementFrames(nodes: PlacedBox[]): Frame[] {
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

  return [...(inVpc.length > 0 ? [frameAround('vpc', 'vpc', 'VPC', inVpc)] : []), ...zones, ...subnets];
}
