// Routes the wires of a diagram: horizontal and vertical runs that go around nodes, the way architecture diagrams are drawn.
// Pure geometry; FlowEdge feeds it the measured nodes.

export interface Point {
  x: number;
  y: number;
}

export interface WireNode {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Where wires arrive and leave; both at the height portY */
  inX: number;
  outX: number;
  portY: number;
  /** Spreads the same traffic over its targets (load balancer, queue...), so its wires leave as one trunk */
  fansOut: boolean;
}

export interface WireEdge {
  id: string;
  source: string;
  target: string;
}

export interface WireRoute {
  /** SVG path; it stops just short of the tip to leave room for the arrowhead */
  path: string;
  /** Where the arrowhead points */
  tip: Point;
  /** Arrow direction in degrees, 0 = right */
  angle: number;
  /** Center of the label */
  label: Point;
}

/** Length of the horizontal run before the first and after the last bend */
const STEM_OUT = 24;
const STEM_IN = 30;
/** Distance between parallel vertical runs */
const LANE = 14;
const CORNER_RADIUS = 7;
/** Radius of the small arc where a wire jumps over another one */
const HOP = 5;
/** Free space kept around nodes */
const CLEARANCE = 8;
/** Distance of a detour from the nodes it passes */
const CORRIDOR_GAP = 24;
const TIP_GAP = 6;
/** Wires that leave a node at different heights: distance of the first from the port, of the next ones, and the limit for the last */
const FIRST_START = 16;
const START_STEP = 14;
const LAST_START = 50;
/** Calls in both directions between stacked nodes run this far left and right of the middle, so both labels fit */
const TWO_WAY_OFFSET = 36;

/**
 * straight:   same row, nothing in between
 * vertical:   one node above the other, bottom to top
 * nearSource: bends right after leaving the source
 * nearTarget: bends right before reaching the target
 * detour:     blocked or backwards, runs along a free horizontal corridor
 */
type Shape = 'straight' | 'vertical' | 'nearSource' | 'nearTarget' | 'detour';

/** Wires of one trunk may overlap; all others are kept apart */
interface Trunk {
  kind: 'into' | 'outOf' | 'single';
  /** The shared node, or the edge itself */
  id: string;
}

interface Plan {
  edge: WireEdge;
  source: WireNode;
  target: WireNode;
  trunk: Trunk;
  shape: Shape;
  startY: number;
  /** x of the vertical run near the source (for vertical wires: of the whole wire) and near the target */
  sourceX: number;
  targetX: number;
  /** y of the horizontal run of a detour */
  corridorY: number;
}

interface VerticalRun {
  x: number;
  low: number;
  high: number;
}

const isSameTrunk = (a: Trunk, b: Trunk) => a.kind === b.kind && a.id === b.id;

function nodesHit(a: Point, b: Point, nodes: WireNode[]): WireNode[] {
  const [left, right] = [Math.min(a.x, b.x) - CLEARANCE, Math.max(a.x, b.x) + CLEARANCE];
  const [top, bottom] = [Math.min(a.y, b.y) - CLEARANCE, Math.max(a.y, b.y) + CLEARANCE];
  return nodes.filter((n) => right > n.left && left < n.right && bottom > n.top && top < n.bottom);
}

const isClear = (points: Point[], nodes: WireNode[]) => points.slice(1).every((point, i) => nodesHit(points[i], point, nodes).length === 0);

const isLevel = (a: WireNode, b: WireNode) => Math.abs(a.portY - b.portY) < 1;

const isStacked = (a: WireNode, b: WireNode) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 40 && (b.top > a.bottom || a.top > b.bottom);

const verticalPoints = (source: WireNode, target: WireNode, x: number): Point[] =>
  target.top > source.bottom
    ? [{ x, y: source.bottom + 4 }, { x, y: target.top }]
    : [{ x, y: source.top }, { x, y: target.bottom + 4 }];

/** The corner points of a planned wire */
function pointsOf({ source, target, shape, startY, sourceX, targetX, corridorY }: Omit<Plan, 'edge' | 'trunk'>): Point[] {
  const start = { x: source.outX, y: startY };
  const end = { x: target.inX, y: target.portY };
  switch (shape) {
    case 'straight':
      return [start, end];
    case 'vertical':
      return verticalPoints(source, target, sourceX);
    case 'detour':
      return [start, { x: sourceX, y: startY }, { x: sourceX, y: corridorY }, { x: targetX, y: corridorY }, { x: targetX, y: end.y }, end];
    default: {
      const x = shape === 'nearSource' ? sourceX : targetX;
      return [start, { x, y: startY }, { x, y: end.y }, end];
    }
  }
}

function planWires(nodes: WireNode[], edges: WireEdge[]): Plan[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const drawn = edges.filter((e) => byId.has(e.source) && byId.has(e.target));
  const inDegree = new Map<string, number>();
  drawn.forEach((e) => inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1));

  // Wires into a shared target merge. Wires out of a node only share a trunk when the node spreads the same traffic;
  // a service calling several dependencies makes separate calls, so each gets its own wire.
  const trunkOf = (e: WireEdge): Trunk =>
    inDegree.get(e.target)! > 1 ? { kind: 'into', id: e.target }
    : byId.get(e.source)!.fansOut ? { kind: 'outOf', id: e.source }
    : { kind: 'single', id: e.id };
  const trunksOf = (list: WireEdge[]) => list.map(trunkOf).filter((trunk, i, all) => all.findIndex((o) => isSameTrunk(o, trunk)) === i);

  const othersThan = (...own: WireNode[]) => nodes.filter((n) => !own.includes(n));
  /** The wire straight down or up to a node above or below, if nothing is in between */
  const verticalX = (source: WireNode, target: WireNode): number | undefined => {
    if (!isStacked(source, target)) return undefined;
    const [left, right] = [Math.max(source.left, target.left), Math.min(source.right, target.right)];
    const isTwoWay = drawn.some((e) => e.source === target.id && e.target === source.id);
    const offset = isTwoWay ? Math.min(TWO_WAY_OFFSET, (right - left) / 2 - CLEARANCE) : 0;
    const x = (left + right) / 2 + (target.top > source.bottom ? -offset : offset);
    return isClear(verticalPoints(source, target, x), othersThan(source, target)) ? x : undefined;
  };

  /** Separate wires leaving the same side leave at different heights, so they never look like one wire */
  const startYOf = (edge: WireEdge, source: WireNode, target: WireNode): number => {
    const trunk = trunkOf(edge);
    const siblings = drawn.filter((o) => o.source === edge.source && verticalX(source, byId.get(o.target)!) === undefined);
    const direction = Math.sign(target.portY - source.portY);
    if (isLevel(source, target) || trunk.kind === 'outOf' || trunksOf(siblings).length < 2) return source.portY;
    const distance = (e: WireEdge) => Math.abs(byId.get(e.target)!.portY - source.portY);
    const sameSide = siblings
      .filter((o) => !isLevel(source, byId.get(o.target)!) && Math.sign(byId.get(o.target)!.portY - source.portY) === direction)
      .sort((a, b) => distance(b) - distance(a));
    const trunks = trunksOf(sameSide);
    const slot = trunks.findIndex((o) => isSameTrunk(o, trunk));
    const step = Math.min(START_STEP, (LAST_START - FIRST_START) / Math.max(1, trunks.length - 1));
    return source.portY + direction * (FIRST_START + step * slot);
  };

  /** Horizontal runs of the detours planned so far */
  const corridorsInUse: Array<{ trunk: Trunk; y: number; left: number; right: number }> = [];

  return drawn.map((edge) => {
    const source = byId.get(edge.source)!;
    const target = byId.get(edge.target)!;
    const others = othersThan(source, target);
    const plan: Plan = {
      edge,
      source,
      target,
      trunk: trunkOf(edge),
      shape: 'straight',
      startY: startYOf(edge, source, target),
      sourceX: Math.max(source.outX + STEM_OUT, source.right + 12),
      targetX: Math.min(target.inX - STEM_IN, target.left - 12),
      corridorY: 0,
    };
    const fits = (candidate: Plan) => isClear(pointsOf(candidate), others);

    const straightDown = verticalX(source, target);
    if (straightDown !== undefined) return { ...plan, shape: 'vertical', sourceX: straightDown };
    const isForward = target.inX - source.outX > STEM_IN + STEM_OUT;
    if (isForward) {
      const shapes: Shape[] = isLevel(source, target) ? ['straight'] : plan.trunk.kind === 'into' ? ['nearTarget', 'nearSource'] : ['nearSource', 'nearTarget'];
      const shape = shapes.find((s) => fits({ ...plan, shape: s }));
      if (shape) return { ...plan, shape };
    }
    const detour: Plan = { ...plan, shape: 'detour' };
    const climb = (y: number) => Math.abs(y - source.portY) + Math.abs(y - target.portY);
    const [left, right] = [Math.min(detour.sourceX, detour.targetX), Math.max(detour.sourceX, detour.targetX)];
    const isFree = (y: number) =>
      corridorsInUse.every((c) => isSameTrunk(c.trunk, detour.trunk) || Math.abs(c.y - y) >= LANE || c.left > right || c.right < left);
    const lanes = drawn.map((_, i) => CORRIDOR_GAP + i * LANE);
    const corridorY = nodes
      .flatMap((n) => lanes.flatMap((gap) => [n.top - gap, n.bottom + gap]))
      .sort((a, b) => climb(a) - climb(b))
      .find((y) => isFree(y) && fits({ ...detour, corridorY: y }) && isClear([{ x: detour.sourceX, y }, { x: detour.targetX, y }], [source, target]))
      ?? Math.max(...nodes.map((n) => n.bottom)) + CORRIDOR_GAP;
    corridorsInUse.push({ trunk: detour.trunk, y: corridorY, left, right });
    return { ...detour, corridorY };
  });
}

/** Moves vertical runs that would lie on top of each other into their own lanes, except within a trunk */
function spreadLanes(plans: Plan[]): void {
  const taken: VerticalRun[] = [];
  const spread = (shape: Shape, key: 'sourceX' | 'targetX', spanOf: (p: Plan) => [number, number]) => {
    const runs = new Map<string, Plan[]>();
    for (const plan of plans.filter((p) => p.shape === shape)) {
      const run = `${plan.trunk.kind}:${plan.trunk.id}|${Math.round(plan[key])}`;
      runs.set(run, [...(runs.get(run) ?? []), plan]);
    }
    for (const run of runs.values()) {
      const ys = run.flatMap(spanOf);
      const [low, high] = [Math.min(...ys), Math.max(...ys)];
      let x = run[0][key];
      while (taken.some((lane) => Math.abs(lane.x - x) < LANE && low < lane.high + 10 && high > lane.low - 10)) x += key === 'sourceX' ? LANE : -LANE;
      taken.push({ x, low, high });
      run.forEach((plan) => { plan[key] = x; });
    }
  };
  spread('nearSource', 'sourceX', (p) => [p.startY, p.target.portY]);
  spread('nearTarget', 'targetX', (p) => [p.startY, p.target.portY]);
  spread('detour', 'sourceX', (p) => [p.startY, p.corridorY]);
  spread('detour', 'targetX', (p) => [p.corridorY, p.target.portY]);
}

const verticalRuns = (points: Point[]): VerticalRun[] =>
  points.slice(1).flatMap((b, i) => {
    const a = points[i];
    return Math.abs(a.x - b.x) < 0.5 ? [{ x: b.x, low: Math.min(a.y, b.y), high: Math.max(a.y, b.y) }] : [];
  });

/** Moves from `from` towards `to` by at most `distance` */
function towards(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: from.x + ((to.x - from.x) / length) * distance, y: from.y + ((to.y - from.y) / length) * distance };
}

/** Rounds the corners, and hops over the vertical runs of other wires to show that they cross without connecting */
function drawPath(points: Point[], crossings: VerticalRun[]): string {
  const at = (p: Point) => `${p.x},${p.y}`;
  let path = `M ${at(points[0])}`;
  for (let i = 1; i < points.length; i++) {
    const [a, b, next] = [points[i - 1], points[i], points[i + 1]];
    if (Math.abs(a.y - b.y) < 0.5) {
      const direction = Math.sign(b.x - a.x);
      const room = CORNER_RADIUS + HOP;
      crossings
        .filter((run) => a.y > run.low + HOP && a.y < run.high - HOP && (run.x - a.x) * direction > room && (b.x - run.x) * direction > room)
        .map((run) => run.x)
        .sort((m, n) => (m - n) * direction)
        .filter((x, k, xs) => k === 0 || Math.abs(x - xs[k - 1]) > HOP * 2)
        .forEach((x) => { path += ` L ${x - HOP * direction},${a.y} A ${HOP} ${HOP} 0 0 ${direction > 0 ? 1 : 0} ${x + HOP * direction},${a.y}`; });
    }
    if (!next) return `${path} L ${at(towards(b, a, TIP_GAP))}`;
    const radius = Math.min(CORNER_RADIUS, Math.hypot(b.x - a.x, b.y - a.y) / 2, Math.hypot(next.x - b.x, next.y - b.y) / 2);
    path += ` L ${at(towards(b, a, radius))} Q ${at(b)} ${at(towards(b, next, radius))}`;
  }
  return path;
}

function labelPosition({ shape, trunk }: Plan, points: Point[]): Point {
  const middle = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  switch (shape) {
    case 'straight':
    case 'vertical':
    case 'nearTarget':
      return middle(points[0], points[1]);
    case 'detour':
      // Closer to the target than to the middle, where a detour tends to cross the wires it goes around
      return middle(middle(points[2], points[3]), points[3]);
    case 'nearSource':
      // The last run of a shared target belongs to every wire of the trunk, so label the part only this wire has
      return trunk.kind === 'into' ? middle(points[1], points[2]) : middle(points[2], towards(points[3], points[2], TIP_GAP));
  }
}

/** Route of every wire by edge id. Wires with an unknown node are left out. */
export function routeWires(nodes: WireNode[], edges: WireEdge[]): Record<string, WireRoute> {
  const plans = planWires(nodes, edges);
  spreadLanes(plans);
  const drawn = plans.map((plan) => {
    const points = pointsOf(plan);
    return { plan, points, runs: verticalRuns(points) };
  });
  return Object.fromEntries(
    drawn.map(({ plan, points }) => {
      const crossings = drawn
        .filter((o) => o.plan.edge.source !== plan.edge.source && o.plan.edge.target !== plan.edge.target)
        .flatMap((o) => o.runs);
      const [beforeLast, tip] = points.slice(-2);
      const angle = plan.shape !== 'vertical' ? 0 : tip.y > beforeLast.y ? 90 : -90;
      return [plan.edge.id, { path: drawPath(points, crossings), tip, angle, label: labelPosition(plan, points) }];
    }),
  );
}
