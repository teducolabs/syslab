import type { FlowEdge, FlowNode } from '../diagram/model';
import type { NodeFaults, SimGraph, SimNodeInput } from './types';
import { isSimulatedKind } from '../catalog';
import { resolveEdgeParams } from '../catalog/edgeParams';

/**
 * Convert the diagram in the store into engine input.
 * Keeps only what affects the simulation (kind, params, zone, edges); drops positions, display state,
 * and support tools with their wires.
 */
export function buildSimGraph(nodes: FlowNode[], edges: FlowEdge[], faults: Record<string, NodeFaults> = {}): SimGraph {
  const simNodes = nodes.flatMap<SimNodeInput>(({ id, data: { kind, label, params, zone } }) =>
    isSimulatedKind(kind) ? [{ id, kind, label, params, ...(faults[id] ? { faults: faults[id] } : {}), ...(zone ? { zone } : {}) }] : [],
  );
  const ids = new Set(simNodes.map((node) => node.id));
  return {
    nodes: simNodes,
    edges: edges
      .filter((edge) => ids.has(edge.source) && ids.has(edge.target) && edge.source !== edge.target)
      .map((edge) => ({ id: edge.id, source: edge.source, target: edge.target, ...resolveEdgeParams(edge.data) })),
  };
}

/** Comparison key: moving or selecting a node doesn't change it, so nothing is resent to the worker */
export function graphKey(graph: SimGraph): string {
  return JSON.stringify(graph);
}
