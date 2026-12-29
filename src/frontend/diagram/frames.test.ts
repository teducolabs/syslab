import { describe, expect, it } from 'vitest';
import { findComponent } from '../catalog';
import { buildSimGraph } from '../simulation/graph';
import { diffDiagrams } from './compare';
import { placementFrames, type Box, type PlacedBox } from './frames';
import { createNode, fromFlow, parseDiagram, starterDiagram, toFlowEdge, toFlowNode } from './model';

const at = (x: number, y: number, place: Pick<PlacedBox, 'zone' | 'network'> = {}): PlacedBox => ({ left: x, top: y, right: x + 100, bottom: y + 100, ...place });
const contains = (outer: Box, inner: Box) => outer.left < inner.left && outer.top < inner.top && outer.right > inner.right && outer.bottom > inner.bottom;

describe('placement frames', () => {
  it('draws nothing when no node is placed', () => {
    expect(placementFrames([at(0, 0), at(200, 0)])).toEqual([]);
  });

  it('draws only the zone when no node is in a network', () => {
    expect(placementFrames([at(0, 0, { zone: 'a' }), at(200, 0)]).map((f) => f.id)).toEqual(['zone-a']);
  });

  it('nests subnets in their zone and zones in the VPC, outermost first', () => {
    const nodes = [at(0, 0, { zone: 'a', network: 'public' }), at(300, 0, { zone: 'a', network: 'private' }), at(0, 400, { zone: 'b', network: 'public' }), at(-300, 0, { network: 'vpc' }), at(-900, 0)];
    const frames = placementFrames(nodes);
    expect(frames.map((f) => f.id)).toEqual(['vpc', 'zone-a', 'zone-b', 'public-a', 'private-a', 'public-b']);
    const get = (id: string) => frames.find((f) => f.id === id)!;
    expect(contains(get('zone-a'), get('public-a'))).toBe(true);
    expect(contains(get('zone-a'), get('private-a'))).toBe(true);
    for (const id of ['zone-a', 'zone-b']) expect(contains(get('vpc'), get(id))).toBe(true);
    expect(contains(get('vpc'), nodes[3]!)).toBe(true);
    expect(get('vpc').left).toBeGreaterThan(nodes[4]!.right);
  });

  it('a zone outside the network stays outside the VPC', () => {
    const [vpc, zone] = placementFrames([at(0, 0, { network: 'public' }), at(900, 0, { zone: 'c' })]);
    expect(vpc!.right).toBeLessThan(zone!.left);
  });
});

describe('network of a node', () => {
  const placed = () => {
    const diagram = starterDiagram();
    diagram.nodes[2]!.network = 'private';
    return diagram;
  };

  it('survives the editor, JSON and reading back; unknown values are dropped', () => {
    const diagram = placed();
    const saved = JSON.parse(JSON.stringify(fromFlow(diagram.nodes.map(toFlowNode), diagram.edges.map(toFlowEdge))));
    expect(parseDiagram(saved).nodes.map((n) => n.network)).toEqual([undefined, undefined, 'private', undefined]);
    saved.nodes[2].network = 'moon';
    expect(parseDiagram(saved).nodes[2]).not.toHaveProperty('network');
  });

  it('shows up when comparing versions', () => {
    expect(diffDiagrams(starterDiagram(), placed()).changed[0]?.notes).toEqual(['Network: none → Private subnet']);
  });

  it('does not change the simulation', () => {
    const graphOf = (d: ReturnType<typeof placed>) => buildSimGraph(d.nodes.map(toFlowNode), d.edges.map(toFlowEdge));
    expect(graphOf(placed())).toEqual(graphOf(starterDiagram()));
  });

  it('is not set on new nodes', () => {
    expect(createNode(findComponent('redis')!, { x: 0, y: 0 })).not.toHaveProperty('network');
  });
});
