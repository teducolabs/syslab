import React from 'react';
import { useStore, type Node } from 'reactflow';
import { placementFrames, type FrameKind, type PlacedBox } from '../../diagram/frames';
import type { NodeData } from '../../diagram/model';

/** Usual cloud diagram colors: purple VPC, green public subnet, blue private subnet. Kubernetes titles sit on the right, clear of the subnet titles */
const FRAME_STYLE: Record<FrameKind, string> = {
  vpc: 'border-violet-500 text-violet-700',
  zone: 'border-dashed border-sky-500/70 text-sky-700',
  public: 'border-green-600/60 bg-green-50/70 text-green-800',
  private: 'border-blue-500/60 bg-blue-50/70 text-blue-800',
  cluster: 'border-2 border-indigo-500/80 text-indigo-700 text-right',
  namespace: 'border-dashed border-indigo-400 text-indigo-700 text-right',
};

/** Nodes React Flow has measured, with where they are placed */
export const placedBoxes = (nodes: Node<NodeData>[]): PlacedBox[] =>
  nodes.flatMap(({ position, width, height, data }) =>
    width && height
      ? [{ left: position.x, top: position.y, right: position.x + width, bottom: position.y + height, zone: data.zone, network: data.network, cluster: data.cluster, namespace: data.namespace }]
      : [],
  );

/** VPC, availability zone, subnet, cluster and namespace frames around the nodes placed in them, drawn behind the nodes */
export const PlacementFrames: React.FC = () => {
  const [x, y, zoom] = useStore((s) => s.transform);
  const nodes = useStore((s) => s.nodeInternals);
  return (
    <div className="absolute left-0 top-0 z-0 origin-top-left pointer-events-none" style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})` }}>
      {placementFrames(placedBoxes([...nodes.values()])).map(({ id, kind, label, left, top, right, bottom }) => (
        <div
          key={id}
          data-frame={id}
          className={`absolute rounded-md border px-3 py-2 whitespace-nowrap text-[11px] font-medium ${FRAME_STYLE[kind]}`}
          style={{ left, top, width: right - left, height: bottom - top }}
        >
          {label}
        </div>
      ))}
    </div>
  );
};
