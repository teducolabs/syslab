import React from 'react';
import { useStore } from 'reactflow';
import type { NodeData } from '../../diagram/model';
import { ZONES } from '../../simulation/types';

const PADDING = 18;
const TITLE_HEIGHT = 20;

/** Dashed frame around the nodes of each availability zone, drawn behind them */
export const ZoneFrames: React.FC = () => {
  const [x, y, zoom] = useStore((s) => s.transform);
  const nodes = useStore((s) => s.nodeInternals);
  const measured = [...nodes.values()].flatMap((n) =>
    n.width && n.height ? [{ left: n.position.x, top: n.position.y, right: n.position.x + n.width, bottom: n.position.y + n.height, zone: (n.data as NodeData).zone }] : [],
  );
  return (
    <div className="absolute left-0 top-0 z-0 origin-top-left pointer-events-none" style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})` }}>
      {ZONES.map((zone) => {
        const members = measured.filter((n) => n.zone === zone);
        if (members.length === 0) return null;
        const left = Math.min(...members.map((n) => n.left)) - PADDING;
        const top = Math.min(...members.map((n) => n.top)) - PADDING - TITLE_HEIGHT;
        return (
          <div
            key={zone}
            className="absolute rounded-md border border-dashed border-sky-500/70 px-3 py-2 text-[11px] font-medium text-sky-700"
            style={{ left, top, width: Math.max(...members.map((n) => n.right)) + PADDING - left, height: Math.max(...members.map((n) => n.bottom)) + PADDING - top }}
          >
            Availability zone {zone.toUpperCase()}
          </div>
        );
      })}
    </div>
  );
};
