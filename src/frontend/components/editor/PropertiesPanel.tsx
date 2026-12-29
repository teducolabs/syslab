import React, { useEffect, useRef, useState } from 'react';
import { Bug, Clock, Copy, Eraser, Skull, Trash2, X, Zap } from 'lucide-react';
import { getKind, isSimulatedKind, resolveParams, sanitizeParam, type ParamDefinition, type SimulatedKindId } from '../../catalog';
import { componentOf, NETWORKS, toNamespace, type FlowNode } from '../../diagram/model';
import { useDiagramStore } from '../../stores/useDiagramStore';
import { useLiveSimStore, useNodeFaults, useNodeLiveStats } from '../../stores/useLiveSimStore';
import { nodeCost } from '../../simulation/cost';
import { formatCost, formatCount, formatMs, formatPercent, formatRate } from '../../simulation/format';
import { ZONES } from '../../simulation/types';
import { FLUSHABLE_KINDS } from '../../simulation/models';
import { GROUPS } from '../../catalog';
import { ComponentLogo } from './ComponentLogo';
import { SectionTitle } from './ui';
import { NumberField } from './ParamField';

const ADDED_LATENCY_MS = 200;
const INJECTED_FAIL_RATE = 0.1;
const INJECTED_POISON_RATE = 0.05;
const groupLabel = new Map(GROUPS.map((g) => [g.id, g.label]));

const FaultChip: React.FC<{ active: boolean; danger?: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, danger, onClick, children }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border text-[12px] font-medium transition-colors ${
      active
        ? danger
          ? 'bg-red-50 border-red-300 text-red-700'
          : 'bg-amber-50 border-amber-300 text-amber-800'
        : danger
          ? 'bg-white border-border text-red-600 hover:border-red-300'
          : 'bg-white border-border text-gray-700 hover:border-gray-300'
    }`}
  >
    {children}
  </button>
);

const Row: React.FC<{ label: string; value: string; tone?: 'warn' | 'bad' }> = ({ label, value, tone }) => (
  <div className="flex items-center justify-between py-0.5 text-[12px]">
    <span className="text-gray-600">{label}</span>
    <span className={`tabular-nums font-medium ${tone === 'bad' ? 'text-red-600' : tone === 'warn' ? 'text-amber-700' : 'text-ink'}`}>{value}</span>
  </div>
);

const CLUSTER_OPTIONS = [{ id: 'cluster', label: 'In the cluster' }] as const;

/** Free text with the namespaces already on the canvas as suggestions; saved on Enter or when leaving the field */
const NamespaceField: React.FC<{ id: string; value: string | undefined; onCommit: (value: string | undefined) => void }> = ({ id, value, onCommit }) => {
  const [text, setText] = useState(value ?? '');
  useEffect(() => setText(value ?? ''), [value]);
  const known = useDiagramStore((s) => [...new Set(s.nodes.flatMap((n) => n.data.namespace ?? []))].sort().join(' '));
  const commit = () => {
    const name = toNamespace(text);
    setText(name ?? '');
    if (name !== value) onCommit(name);
  };
  // Clicking another node closes the field without a blur event: save what was typed then too
  const latestCommit = useRef(commit);
  useEffect(() => {
    latestCommit.current = commit;
  });
  useEffect(() => () => latestCommit.current(), []);
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <label htmlFor={id} className="text-[13px] text-gray-700">
        Namespace
      </label>
      <input
        id={id}
        value={text}
        list={`${id}-known`}
        maxLength={63}
        placeholder="None"
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="w-[132px] h-8 rounded-lg border border-border bg-white px-2 text-[13px] text-ink placeholder-gray-400 outline-none focus:border-primary"
      />
      <datalist id={`${id}-known`}>
        {known.split(' ').filter(Boolean).map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
    </div>
  );
};

/** Labelled dropdown where "Not set" removes the value */
function PlacementSelect<T extends string>({ id, label, value, options, onChange }: {
  id: string;
  label: string;
  value: T | undefined;
  options: ReadonlyArray<{ id: T; label: string }>;
  onChange: (value: T | undefined) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <label htmlFor={id} className="text-[13px] text-gray-700">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(options.find((o) => o.id === e.target.value)?.id)}
        className="w-[132px] h-8 rounded-lg border border-border bg-white px-2 text-[13px] text-ink outline-none focus:border-primary"
      >
        <option value="">Not set</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Estimated monthly cost (fixed capacity + usage at the live load) and the live numbers of the newer models */
const CostAndHealth: React.FC<{
  kind: SimulatedKindId;
  params: Record<string, number>;
  live: ReturnType<typeof useNodeLiveStats>;
}> = ({ kind, params, live }) => {
  const idle = nodeCost(kind, params, { inRps: 0, instances: params.instances ?? 1 });
  const stale = live?.staleReadRatio ?? 0;
  return (
    <section>
      <SectionTitle>Cost and health</SectionTitle>
      <Row label="Fixed cost" value={`${formatCost(idle.fixed)}/mo`} />
      {live && (
        <>
          <Row label="At current load" value={`${formatCost(live.costPerMonth)}/mo`} />
          <Row label="Incoming" value={formatRate(live.inRps)} />
          {live.memoryMb !== undefined && live.memoryLimitMb !== undefined && (
            <Row label="Memory used" value={formatPercent(live.memoryMb / live.memoryLimitMb, 0)} tone={live.memoryMb >= live.memoryLimitMb * 0.85 ? 'warn' : undefined} />
          )}
        </>
      )}
      {live?.replicaLagMs !== undefined && (
        <>
          <Row label="Replica lag" value={formatMs(live.replicaLagMs)} tone={live.replicaLagMs > (params.readAfterWriteMs ?? 1000) ? 'bad' : undefined} />
          <Row label="Stale reads" value={formatPercent(stale)} tone={stale > 0.05 ? 'bad' : stale > 0.005 ? 'warn' : undefined} />
        </>
      )}
      {live?.redeliveryRps !== undefined && <Row label="Redelivered" value={formatRate(live.redeliveryRps)} tone={live.redeliveryRps > 0 ? 'warn' : undefined} />}
      {live?.deadLetters !== undefined && <Row label="Dead letters" value={formatCount(live.deadLetters)} tone={live.deadLetters > 0 ? 'warn' : undefined} />}
      <p className="mt-1 text-[11px] text-gray-400">Rough public-cloud list prices in USD, for comparing designs, not a quote.</p>
    </section>
  );
};

/** Right-hand inspector content when a node is selected */
export const PropertiesPanel: React.FC<{ node: FlowNode }> = ({ node }) => {
  const updateNode = useDiagramStore((s) => s.updateNode);
  const removeNode = useDiagramStore((s) => s.removeNode);
  const duplicateNode = useDiagramStore((s) => s.duplicateNode);
  const selectNode = useDiagramStore((s) => s.selectNode);
  const faults = useNodeFaults(node.id);
  const setFault = useLiveSimStore((s) => s.setFault);
  const flushCache = useLiveSimStore((s) => s.flushCache);
  const simStopped = useLiveSimStore((s) => s.status === 'stopped');
  const live = useNodeLiveStats(node.id);
  const [labelDraft, setLabelDraft] = useState(node.data.label);
  useEffect(() => setLabelDraft(node.data.label), [node.id, node.data.label]);

  const { kind, params } = node.data;
  const definition = getKind(kind);
  const component = componentOf(node.data);
  const isSource = kind === 'trafficSource';
  const isSimulated = isSimulatedKind(kind);

  const groups = definition.params.reduce<Record<string, ParamDefinition[]>>((acc, param) => {
    (acc[param.group] ??= []).push(param);
    return acc;
  }, {});

  const commitParam = (key: string, raw: number) => {
    const value = sanitizeParam(kind, key, raw);
    if (value !== undefined) updateNode(node.id, { params: { ...params, [key]: value } });
  };

  const commitLabel = () => {
    const next = labelDraft.trim();
    if (next && next !== node.data.label) updateNode(node.id, { label: next });
    else setLabelDraft(node.data.label);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 pt-4 pb-3 border-b border-border">
        <div className="flex items-start gap-3">
          <ComponentLogo component={component} size={40} />
          <div className="min-w-0 flex-1">
            <input
              value={labelDraft}
              onChange={(e) => setLabelDraft(e.target.value)}
              onBlur={commitLabel}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              className="w-full text-[15px] font-semibold text-ink bg-transparent rounded px-1 -mx-1 outline-none hover:bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20"
              aria-label="Component name"
            />
            <div className="text-[12px] text-muted truncate">
              {component.label} · {groupLabel.get(component.group)}
            </div>
            <div className="text-[11px] text-gray-400">{isSimulated ? `Simulated as ${definition.label.toLowerCase()}` : 'Not simulated'}</div>
          </div>
          <button
            type="button"
            className="p-1 text-gray-400 hover:text-ink"
            title="Duplicate with connections (Ctrl+D)"
            aria-label="Duplicate component"
            onClick={() => duplicateNode(node.id)}
          >
            <Copy className="w-4 h-4" />
          </button>
          <button type="button" className="p-1 text-gray-400 hover:text-red-600" title="Delete component" onClick={() => removeNode(node.id)}>
            <Trash2 className="w-4 h-4" />
          </button>
          <button type="button" className="p-1 text-gray-400 hover:text-ink" title="Close" onClick={() => selectNode(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {!isSimulated && (
          <p className="text-[12px] text-muted leading-snug">
            Support tools help run the system, but user requests do not pass through them. This component and its wires have no load, cost or faults in the
            simulation.
          </p>
        )}

        {isSimulated && !isSource && (
          <section>
            <SectionTitle>Fault injection</SectionTitle>
            <div className="flex flex-wrap gap-1.5">
              <FaultChip danger active={Boolean(faults?.killed)} onClick={() => setFault(node.id, { killed: !faults?.killed })}>
                <Skull className="w-3.5 h-3.5" />
                Kill
              </FaultChip>
              <FaultChip
                active={(faults?.addedLatencyMs ?? 0) > 0}
                onClick={() => setFault(node.id, { addedLatencyMs: faults?.addedLatencyMs ? undefined : ADDED_LATENCY_MS })}
              >
                <Clock className="w-3.5 h-3.5" />+{ADDED_LATENCY_MS} ms latency
              </FaultChip>
              <FaultChip
                active={(faults?.failRate ?? 0) > 0}
                onClick={() => setFault(node.id, { failRate: faults?.failRate ? undefined : INJECTED_FAIL_RATE })}
              >
                <Zap className="w-3.5 h-3.5" />
                Fail {INJECTED_FAIL_RATE * 100}%
              </FaultChip>
              {kind === 'queue' && (
                <FaultChip
                  active={(faults?.poisonRate ?? 0) > 0}
                  onClick={() => setFault(node.id, { poisonRate: faults?.poisonRate ? undefined : INJECTED_POISON_RATE })}
                >
                  <Bug className="w-3.5 h-3.5" />
                  Poison {INJECTED_POISON_RATE * 100}%
                </FaultChip>
              )}
              {FLUSHABLE_KINDS.has(kind) && (
                <button
                  type="button"
                  disabled={simStopped}
                  onClick={() => flushCache(node.id)}
                  title={simStopped ? 'Run the simulation first' : 'Empty the cache now: every lookup misses until it warms up again (about 30 s)'}
                  className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border text-[12px] font-medium transition-colors bg-white border-border text-gray-700 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Flush cache
                </button>
              )}
            </div>
          </section>
        )}

        {isSimulated && !isSource && <CostAndHealth kind={kind} params={resolveParams(kind, component, params)} live={live} />}

        {Object.entries(groups).map(([group, defs]) => (
          <section key={group}>
            <SectionTitle>{group}</SectionTitle>
            {defs.map((def) => (
              <NumberField key={def.key} definition={def} value={params[def.key]} onCommit={(value) => commitParam(def.key, value)} />
            ))}
          </section>
        ))}

        {!isSource && (
          <section>
            <SectionTitle>Placement</SectionTitle>
            {isSimulated && (
              <PlacementSelect
                id={`zone-${node.id}`}
                label="Availability zone"
                value={node.data.zone}
                options={ZONES.map((zone) => ({ id: zone, label: `Zone ${zone.toUpperCase()}` }))}
                onChange={(zone) => updateNode(node.id, { zone })}
              />
            )}
            <PlacementSelect
              id={`network-${node.id}`}
              label="Network"
              value={node.data.network}
              options={NETWORKS}
              onChange={(network) => updateNode(node.id, { network })}
            />
            <PlacementSelect
              id={`cluster-${node.id}`}
              label="Kubernetes"
              value={node.data.cluster && 'cluster'}
              options={CLUSTER_OPTIONS}
              onChange={(cluster) => updateNode(node.id, { cluster: cluster ? true : undefined, namespace: undefined })}
            />
            {node.data.cluster && (
              <NamespaceField key={node.id} id={`namespace-${node.id}`} value={node.data.namespace} onCommit={(namespace) => updateNode(node.id, { namespace })} />
            )}
            <p className="text-[11px] text-muted">Network and Kubernetes are drawn as frames and do not change the simulation.</p>
          </section>
        )}
      </div>

      {definition.params.length > 0 && (
        <div className="px-4 py-2.5 border-t border-border flex justify-end">
          <button
            type="button"
            className="text-[12px] font-medium text-muted hover:text-ink"
            onClick={() => updateNode(node.id, { params: resolveParams(kind, component) })}
          >
            Restore preset values
          </button>
        </div>
      )}
    </div>
  );
};
