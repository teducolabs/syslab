import React, { memo } from 'react';
import { BaseEdge, EdgeLabelRenderer, internalsSymbol, useStore, type EdgeProps, type ReactFlowState } from 'reactflow';
import { getKind, type ComponentKindId } from '../../catalog';
import { BRAND } from '../../config/brand';
import type { EdgeData, NodeData } from '../../diagram/model';
import { useLiveSimStore } from '../../stores/useLiveSimStore';
import { isAsyncSource, isFlowing, isSupportWire, wireLabel } from './notation';
import { routeWires, type WireNode, type WireRoute } from './wireRouting';

const WIRE = '#475569';
const SELECTED = BRAND.colors.blue;
const FAILING = '#dc2626';

/** Nodes with the positions React Flow measured; nodes not on screen yet are left out */
function measuredNodes(nodes: ReactFlowState['nodeInternals']): WireNode[] {
  return [...nodes.values()].flatMap((node) => {
    if (!node.width || !node.height) return [];
    const { x, y } = node.positionAbsolute ?? node.position;
    const ports = node[internalsSymbol]?.handleBounds;
    const [input, output] = [ports?.target?.[0], ports?.source?.[0]];
    const port = output ?? input;
    return [{
      id: node.id,
      left: x,
      right: x + node.width,
      top: y,
      bottom: y + node.height,
      inX: input ? x + input.x + input.width / 2 : x,
      outX: output ? x + output.x + output.width / 2 : x + node.width,
      portY: y + (port ? port.y + port.height / 2 : node.height / 2),
      fansOut: ['router', 'messaging'].includes(getKind((node.data as NodeData).kind).role),
    }];
  });
}

/** Wires are routed together, so every edge reads its route from one shared result per change of the diagram */
let latest: { nodes: ReactFlowState['nodeInternals']; edges: ReactFlowState['edges']; routes: Record<string, WireRoute> } | null = null;

function routesOf({ nodeInternals: nodes, edges }: ReactFlowState): Record<string, WireRoute> {
  if (latest?.nodes !== nodes || latest.edges !== edges) latest = { nodes, edges, routes: routeWires(measuredNodes(nodes), edges) };
  return latest.routes;
}

const isSameRoute = (a?: WireRoute, b?: WireRoute) => a?.path === b?.path && a?.label.x === b?.label.x && a?.label.y === b?.label.y;

const kindOf = (state: ReactFlowState, nodeId: string): ComponentKindId | undefined => (state.nodeInternals.get(nodeId)?.data as NodeData | undefined)?.kind;

/**
 * Connection between two nodes. Solid with a filled arrow: the caller waits for the response.
 * Dashed with an open arrow: a consumer pulls from a queue, topic or stream later, or the wire belongs to a support tool.
 * During simulation, dots move along wires that carry traffic; red means failing calls or an open circuit.
 */
export const FlowEdge = memo(({ id, source, target, selected, data }: EdgeProps<EdgeData>) => {
  const route = useStore((s) => routesOf(s)[id], isSameRoute);
  const from = useStore((s) => kindOf(s, source));
  const to = useStore((s) => kindOf(s, target));
  const live = useLiveSimStore((s) => s.snapshot?.edges[id] ?? null);
  if (!route || !from || !to) return null;

  const isAsync = isAsyncSource(from);
  const isDashed = isAsync || isSupportWire(from, to);
  const label = wireLabel({ from, to, policy: data, live });
  const flowing = isFlowing(live);
  const isOpen = live?.circuit === 'open' || live?.circuit === 'halfOpen';
  const isFailing = isOpen || (flowing && !isAsync && live.responseRps < live.rps * 0.95);
  const color = selected ? SELECTED : isFailing ? FAILING : WIRE;
  const { x, y } = route.tip;

  return (
    <>
      <BaseEdge id={id} path={route.path} interactionWidth={18} style={{ stroke: color, strokeWidth: selected ? 2.5 : 1.75, strokeDasharray: isDashed ? '5 4' : undefined }} />
      <g transform={`rotate(${route.angle} ${x} ${y})`}>
        {isDashed ? (
          <path d={`M ${x - 9},${y - 5} L ${x - 1},${y} L ${x - 9},${y + 5}`} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d={`M ${x - 9},${y - 4.5} L ${x},${y} L ${x - 9},${y + 4.5} Z`} fill={color} />
        )}
      </g>
      {flowing && !isOpen && (
        <path className="wire-flow" d={route.path} fill="none" stroke={isFailing ? FAILING : SELECTED} strokeWidth={3.5} strokeLinecap="round" strokeDasharray="0.1 22" pointerEvents="none" />
      )}
      {label && (
        <EdgeLabelRenderer>
          <div
            className={`absolute pointer-events-none whitespace-nowrap bg-white px-1.5 text-[12.5px] leading-none tabular-nums ${isFailing ? 'text-red-700' : 'text-slate-600'}`}
            style={{ transform: `translate(-50%, -50%) translate(${route.label.x}px, ${route.label.y}px)` }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});

FlowEdge.displayName = 'FlowEdge';
