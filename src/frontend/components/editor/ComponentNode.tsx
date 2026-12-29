import React, { memo, useEffect, useRef, useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { componentOf, type NodeData } from '../../diagram/model';
import { useDiagramStore } from '../../stores/useDiagramStore';
import { useNodeLiveStats } from '../../stores/useLiveSimStore';
import type { NodeLiveStats, NodeLiveStatus } from '../../simulation/types';
import { ComponentLogo } from './ComponentLogo';
import { liveLine, problemLine, sizingLine } from './notation';

const WIDTH = 200;
const LOGO_SIZE = 84;
/** Square around the logo; wires connect to its left and right sides */
const FRAME_SIZE = 112;
const PORT_SIZE = 9;

/** Center of the logo, measured from the top left corner of the node */
export const LOGO_CENTER = { x: WIDTH / 2, y: FRAME_SIZE / 2 };

const PORT_INSET = (WIDTH - FRAME_SIZE - PORT_SIZE) / 2;

const FRAME_BORDER: Record<NodeLiveStatus, string> = {
  idle: 'border-transparent',
  healthy: 'border-transparent',
  warning: 'border-transparent',
  critical: 'border-red-600',
  down: 'border-red-600 border-dashed',
};

/** Color by load: green < 75% ≤ yellow < 90% ≤ red */
function loadColor(ratio: number): string {
  return ratio >= 0.9 ? '#dc2626' : ratio >= 0.75 ? '#d97706' : '#059669';
}

/** Node name: double-click to rename */
const Title: React.FC<{ nodeId: string; label: string; selected: boolean }> = ({ nodeId, label, selected }) => {
  const updateNode = useDiagramStore((s) => s.updateNode);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  if (!editing) {
    return (
      <div className={`truncate text-[16px] font-semibold leading-6 ${selected ? 'text-primary' : 'text-ink'}`} onDoubleClick={() => { setDraft(label); setEditing(true); }} title="Double-click to rename">
        {label}
      </div>
    );
  }
  const commit = () => {
    const next = draft.trim();
    if (next && next !== label) updateNode(nodeId, { label: next });
    setEditing(false);
  };
  return (
    <input
      ref={inputRef}
      className="nodrag w-full text-[16px] font-semibold text-ink leading-[22px] text-center bg-white border border-primary rounded outline-none"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        if (e.key === 'Escape') setEditing(false);
        e.stopPropagation();
      }}
    />
  );
};

/** Running copies next to the logo, e.g. "×3 (+1)" while one more is starting */
function instanceCount({ kind, params }: NodeData, live: NodeLiveStats | null): string {
  if (kind !== 'serverGroup') return '';
  return `×${live?.instances ?? params.instances}${live?.pendingInstances ? ` (+${live.pendingInstances})` : ''}`;
}

/** Node on the canvas: a large logo with its name and size below; live load, throughput and problems during simulation */
export const ComponentNode = memo(({ id, data, selected }: NodeProps<NodeData>) => {
  const live = useNodeLiveStats(id);
  const isSource = data.kind === 'trafficSource';
  // The engine reports no load for traffic sources and CDNs
  const load = live && !isSource && data.kind !== 'cdn' ? live.utilization : null;
  const count = instanceCount(data, live);
  const problems = live ? problemLine(live) : '';
  const isFailing = live?.status === 'critical' || live?.status === 'down';

  return (
    <div className="relative" style={{ width: WIDTH }}>
      <div
        className={`relative mx-auto flex items-center justify-center rounded-lg border-2 ${FRAME_BORDER[live?.status ?? 'idle']} ${selected ? 'ring-2 ring-primary' : ''}`}
        style={{ width: FRAME_SIZE, height: FRAME_SIZE }}
      >
        <ComponentLogo component={componentOf(data)} size={LOGO_SIZE} />
        {load !== null && (
          <div className="absolute inset-x-3 bottom-[3px] h-[5px] overflow-hidden rounded-full bg-slate-200">
            <div className="h-full transition-[width] duration-300" style={{ width: `${Math.min(1, load) * 100}%`, background: loadColor(load) }} />
          </div>
        )}
        {count && <div className="absolute left-full top-0 ml-1 whitespace-nowrap text-[14px] font-semibold tabular-nums text-slate-700">{count}</div>}
      </div>

      <div className="text-center text-[13px] leading-[19px] tabular-nums text-slate-600">
        <Title nodeId={id} label={data.label} selected={selected} />
        <div>{live ? liveLine(data.kind, live) : sizingLine(data)}</div>
        {load !== null && (
          <div className="font-semibold" style={{ color: loadColor(load) }}>
            {live!.utilizationLabel} {Math.round(load * 100)}%
          </div>
        )}
        {problems && <div className="text-red-700">{problems}</div>}
        {live?.alert && <div className={`font-medium leading-tight ${isFailing ? 'text-red-700' : 'text-amber-700'}`}>{live.alert}</div>}
      </div>

      {!isSource && <Handle type="target" position={Position.Left} className="node-port" style={{ top: LOGO_CENTER.y, left: PORT_INSET }} />}
      <Handle type="source" position={Position.Right} className="node-port" style={{ top: LOGO_CENTER.y, right: PORT_INSET }} />
    </div>
  );
});

ComponentNode.displayName = 'ComponentNode';
