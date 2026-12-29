import { describe, expect, it } from 'vitest';
import { TEMPLATES } from '../../templates/templates';
import { buildTemplateDiagram } from '../../templates/buildTemplate';
import { getKind } from '../../catalog';
import { routeWires, type WireEdge, type WireNode } from './wireRouting';

/** A node 200 x 180 with its connection points 44 px in from the sides and 56 px down, as on the canvas */
const at = (id: string, x: number, y: number, fansOut = false): WireNode => ({
  id, left: x, right: x + 200, top: y, bottom: y + 180, inX: x + 44, outX: x + 156, portY: y + 56, fansOut,
});
const wire = (source: string, target: string): WireEdge => ({ id: `${source}>${target}`, source, target });

type Point = [number, number];
/** The points a path visits, read back from its SVG commands */
const pointsOf = (path: string): Point[] =>
  [...path.matchAll(/[MLQA][^MLQA]*/g)].flatMap(([command]) => {
    const n = [...command.matchAll(/-?\d+(?:\.\d+)?/g)].map(Number);
    if (command[0] === 'A') return [[n[5], n[6]] as Point];
    return n.length === 4 ? [[n[0], n[1]], [n[2], n[3]]] as Point[] : [[n[0], n[1]] as Point];
  });
const crossed = (path: string, nodes: WireNode[]) => {
  const points = pointsOf(path);
  return nodes.filter((n) => points.slice(1).some(([x2, y2], i) => {
    const [x1, y1] = points[i];
    return Math.max(x1, x2) > n.left && Math.min(x1, x2) < n.right && Math.max(y1, y2) > n.top && Math.min(y1, y2) < n.bottom;
  })).map((n) => n.id);
};

describe('wire routing', () => {
  it('draws a straight wire between nodes in the same row', () => {
    const { 'a>b': route } = routeWires([at('a', 0, 0), at('b', 320, 0)], [wire('a', 'b')]);
    const points = pointsOf(route.path);
    expect(points[0]).toEqual([156, 56]);
    expect(new Set(points.map(([, y]) => y))).toEqual(new Set([56]));
    expect(route.tip).toEqual({ x: 364, y: 56 });
  });

  it('uses only horizontal and vertical runs, apart from rounded corners', () => {
    const { 'a>b': route } = routeWires([at('a', 0, 0), at('b', 320, 280)], [wire('a', 'b')]);
    const points = pointsOf(route.path);
    for (let i = 1; i < points.length; i++) {
      const [dx, dy] = [points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]];
      expect(Math.min(Math.abs(dx), Math.abs(dy))).toBeLessThan(0.01);
    }
    expect(route.tip).toEqual({ x: 364, y: 336 });
  });

  it('goes around a node that stands in the way', () => {
    const nodes = [at('a', 0, 0), at('middle', 320, 0), at('b', 640, 0)];
    const { 'a>b': route } = routeWires(nodes, [wire('a', 'b')]);
    expect(crossed(route.path, [nodes[1]])).toEqual([]);
  });

  it('takes the short way round to a node further down, on its own wire', () => {
    const nodes = [at('a', 320, 0), at('right', 640, 0), at('middle', 260, 280), at('b', 260, 560)];
    const routes = routeWires(nodes, [wire('a', 'right'), wire('a', 'middle'), wire('a', 'b')]);
    const points = pointsOf(routes['a>b'].path);
    expect(crossed(routes['a>b'].path, [nodes[2]])).toEqual([]);
    expect(Math.min(...points.map(([, y]) => y))).toBeGreaterThan(56);
    expect(points[0]).not.toEqual(pointsOf(routes['a>right'].path)[0]);
  });

  it('connects a node to the one below it from bottom to top', () => {
    const { 'a>b': route } = routeWires([at('a', 0, 0), at('b', 0, 280)], [wire('a', 'b')]);
    expect(route.tip).toEqual({ x: 100, y: 280 });
    expect(route.angle).toBe(90);
  });

  it('merges wires into the same node into one trunk, and keeps separate calls apart', () => {
    const last = (path: string) => pointsOf(path).slice(-2);
    const into = routeWires([at('a', 0, 0), at('b', 0, 560), at('c', 640, 280)], [wire('a', 'c'), wire('b', 'c')]);
    expect(last(into['a>c'].path)).toEqual(last(into['b>c'].path));

    const outOf = routeWires([at('a', 0, 0), at('b', 640, 280), at('c', 640, 560)], [wire('a', 'b'), wire('a', 'c')]);
    expect(pointsOf(outOf['a>b'].path)[0]).not.toEqual(pointsOf(outOf['a>c'].path)[0]);
  });

  it('fans out from one trunk when the source spreads the same traffic', () => {
    const routes = routeWires([at('lb', 0, 280, true), at('b', 640, 0), at('c', 640, 560)], [wire('lb', 'b'), wire('lb', 'c')]);
    expect(pointsOf(routes['lb>b'].path)[0]).toEqual(pointsOf(routes['lb>c'].path)[0]);
  });

  /** Points strictly inside a horizontal or vertical run of both paths */
  const overlap = (a: string, b: string) => {
    const runs = (path: string) => pointsOf(path).slice(1).map((p, i) => [pointsOf(path)[i], p] as const);
    return runs(a).some(([a1, a2]) => runs(b).some(([b1, b2]) => [0, 1].some((axis) => {
      const other = 1 - axis;
      const onOneLine = [a2, b1, b2].every((p) => Math.abs(p[other] - a1[other]) < 1);
      return onOneLine && Math.min(Math.max(a1[axis], a2[axis]), Math.max(b1[axis], b2[axis])) - Math.max(Math.min(a1[axis], a2[axis]), Math.min(b1[axis], b2[axis])) > 1;
    })));
  };

  it('keeps unrelated detours apart', () => {
    const row = [at('a', 0, 0), at('b', 320, 0), at('c', 640, 0), at('d', 960, 0)];
    const inRow = routeWires(row, [wire('a', 'c'), wire('b', 'd')]);
    expect(overlap(inRow['a>c'].path, inRow['b>d'].path)).toBe(false);

    const column = [at('a', 0, 0), at('b', 0, 280), at('c', 0, 560)];
    const inColumn = routeWires(column, [wire('a', 'c'), wire('c', 'a')]);
    expect(overlap(inColumn['a>c'].path, inColumn['c>a'].path)).toBe(false);
  });

  it('draws calls in both directions between stacked nodes as two wires with readable labels', () => {
    const routes = routeWires([at('a', 0, 0), at('b', 0, 280)], [wire('a', 'b'), wire('b', 'a')]);
    expect(overlap(routes['a>b'].path, routes['b>a'].path)).toBe(false);
    expect(Math.abs(routes['a>b'].label.x - routes['b>a'].label.x)).toBeGreaterThanOrEqual(60);
  });

  it('starts every wire within the logo frame, however many there are', () => {
    const targets = [1, 2, 3, 4, 5, 6].map((i) => at(`t${i}`, 640, 280 * i));
    const routes = routeWires([at('a', 0, 0), ...targets], targets.map((t) => wire('a', t.id)));
    const starts = targets.map((t) => pointsOf(routes[`a>${t.id}`].path)[0][1]);
    expect(new Set(starts).size).toBe(6);
    expect(Math.max(...starts)).toBeLessThan(112);
  });

  it('skips a wire whose node is not measured yet', () => {
    expect(routeWires([at('a', 0, 0)], [wire('a', 'b')])).toEqual({});
  });

  it.each(TEMPLATES.map((t) => [t.id, t] as const))('no wire runs through a node and no label covers another in the %s template', (_id, template) => {
    const diagram = buildTemplateDiagram(template);
    const nodes = diagram.nodes.map((n) => at(n.id, n.position.x, n.position.y, ['router', 'messaging'].includes(getKind(n.kind).role)));
    const routes = routeWires(nodes, diagram.edges);
    expect(Object.keys(routes)).toHaveLength(diagram.edges.length);
    for (const edge of diagram.edges) {
      const others = nodes.filter((n) => n.id !== edge.source && n.id !== edge.target);
      expect(crossed(routes[edge.id].path, others), edge.id).toEqual([]);
    }
    // Labels are about 60 px wide and 13 px high
    const labels = Object.entries(routes).map(([id, { label }]) => ({ id, ...label }));
    const covered = labels.flatMap((a, i) => labels.slice(i + 1).filter((b) => Math.abs(a.x - b.x) < 60 && Math.abs(a.y - b.y) < 13).map((b) => `${a.id} / ${b.id}`));
    expect(covered).toEqual([]);
  });
});
