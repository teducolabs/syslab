// The words and numbers written on the diagram: under each node and on each wire.
import { getKind, isSimulatedKind, type ComponentKindId } from '../../catalog';
import type { EdgeData, NodeData } from '../../diagram/model';
import { formatCount, formatMs, formatRate } from '../../simulation/format';
import type { EdgeLiveStats, NodeLiveStats } from '../../simulation/types';

const join = (parts: Array<string | false | 0 | undefined>) => parts.filter(Boolean).join(' · ');
const plural = (count: number, word: string) => `${formatCount(count)} ${word}${Math.round(count) === 1 ? '' : 's'}`;
const percent = (ratio: number) => `${Math.round(ratio * 100)}%`;

/** Configured size of a component, in the units engineers quote for its kind */
export function sizingLine({ kind, params: p }: Pick<NodeData, 'kind' | 'params'>): string {
  switch (kind) {
    case 'trafficSource': return `${formatCount(p.users)} users · ${formatRate(p.requestsPerSecond)} req/s`;
    case 'dns': return `TTL ${p.cacheTtlSec} s`;
    case 'cdn': return `${percent(p.cacheHitRatio)} hit · ${p.edgeLatencyMs} ms`;
    case 'loadBalancer': return plural(p.maxConnections, 'conn');
    case 'apiGateway': return `limit ${formatCount(p.rateLimitPerSecond)} req/s`;
    case 'server': return `${p.vcpu} vCPU · ${p.ramGb} GB`;
    case 'serverGroup': return `${p.instances} × ${p.vcpu} vCPU · ${p.ramGb} GB`;
    case 'worker': return `${p.vcpu} vCPU · ${plural(p.concurrency, 'thread')}`;
    case 'serverlessFunction': return `${p.memoryMb} MB · ${p.durationMs} ms`;
    case 'relationalDb': return join([`${p.vcpu} vCPU`, plural(p.maxConnections, 'conn'), p.readReplicas > 0 && plural(p.readReplicas, 'replica')]);
    case 'documentDb': return `${p.vcpu} vCPU · ${plural(p.shards, 'shard')}`;
    case 'keyValueDb': return `${formatCount(p.maxOpsPerSecond)} ops/s`;
    case 'wideColumnDb': return `${plural(p.nodes, 'node')} · RF ${p.replicationFactor}`;
    case 'cache': return `${p.memoryGb} GB · ${percent(p.hitRatio)} hit`;
    case 'queue': return `depth ${formatCount(p.maxDepth)}`;
    case 'pubSub': return `${formatCount(p.maxPublishPerSecond)} msg/s`;
    case 'eventStream': return plural(p.partitions, 'partition');
    case 'objectStorage': return `${formatCount(p.maxRequestsPerSecond)} req/s`;
    case 'searchEngine': return plural(p.nodes, 'node');
    case 'analytics': return `${p.maxConcurrentQueries} queries`;
    case 'externalApi': return `limit ${formatCount(p.rateLimitPerSecond)} req/s`;
    case 'supportTool': return '';
  }
}

/** Throughput, then whichever matters most: the backlog, the queue or the latency */
export function liveLine(kind: ComponentKindId, stats: NodeLiveStats): string {
  if (kind === 'trafficSource') return `${formatRate(stats.inRps)} req/s sent`;
  const second =
    stats.backlog !== undefined ? `${formatCount(stats.backlog)} waiting`
    : stats.queue >= 1 ? `${formatCount(stats.queue)} queued`
    : formatMs(stats.latencyMs);
  return `${formatRate(stats.okRps)}/s · ${second}`;
}

/** What is going wrong in numbers; empty for a healthy node */
export function problemLine(stats: NodeLiveStats): string {
  const deadLetters = stats.deadLetters ?? 0;
  return join([
    stats.errRps > 0.05 && `${formatRate(stats.errRps)}/s failed`,
    deadLetters >= 0.5 && plural(deadLetters, 'dead letter'),
    (stats.staleReadRatio ?? 0) >= 0.01 && `${formatMs(stats.replicaLagMs)} replica lag`,
  ]);
}

/** Consumers pull from queues, topics and streams later: nobody waits for a response */
export const isAsyncSource = (kind: ComponentKindId) => getKind(kind).role === 'messaging';

/** Wires to or from a support tool carry no user requests */
export const isSupportWire = (from: ComponentKindId, to: ComponentKindId) => !isSimulatedKind(from) || !isSimulatedKind(to);

/** What travels on a wire, from the kinds at both ends */
function verb(from: ComponentKindId, to: ComponentKindId): string {
  if (isAsyncSource(from)) return 'consume';
  if (to === 'queue') return 'enqueue';
  if (isAsyncSource(to)) return 'publish';
  if (to === 'dns') return 'resolve';
  if (to === 'cache') return 'get / set';
  if (to === 'relationalDb') return 'SQL';
  if (to === 'objectStorage') return 'get / put';
  if (to === 'searchEngine' || to === 'analytics') return 'query';
  if (getKind(to).role === 'data') return 'read / write';
  if (from === 'trafficSource' || to === 'externalApi') return 'HTTPS';
  return getKind(from).role === 'router' ? 'forward' : 'request';
}

function policySummary(policy: EdgeData): string {
  return join([
    policy.timeoutMs && `${formatMs(policy.timeoutMs)} timeout`,
    policy.retries && `${policy.retries}× retry`,
    policy.breakerErrorPct && `breaker ${policy.breakerErrorPct}%`,
  ]);
}

export const isFlowing = (live: EdgeLiveStats | null | undefined): live is EdgeLiveStats => (live?.rps ?? 0) >= 0.05;

/** Label of a wire, empty for support tools: an open circuit first, then live traffic, the resilience policy, and what the wire carries */
export function wireLabel({ from, to, policy, live }: { from: ComponentKindId; to: ComponentKindId; policy?: EdgeData; live?: EdgeLiveStats | null }): string {
  if (isSupportWire(from, to)) return '';
  if (live?.circuit === 'open') return 'circuit open';
  if (live?.circuit === 'halfOpen') return 'circuit half-open';
  if (isFlowing(live)) {
    return join([`${formatRate(live.rps)}${live.async ? ' msg/s' : '/s'}`, live.retryRps >= 0.5 && `${formatRate(live.retryRps)}/s retries`]);
  }
  return (policy && policySummary(policy)) || verb(from, to);
}
