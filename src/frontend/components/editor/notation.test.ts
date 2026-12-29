import { describe, expect, it } from 'vitest';
import { getBasicComponent, resolveParams, type ComponentKindId } from '../../catalog';
import type { EdgeLiveStats, NodeLiveStats } from '../../simulation/types';
import { liveLine, problemLine, sizingLine, wireLabel } from './notation';

const node = (kind: ComponentKindId, params: Record<string, number>) => ({
  kind,
  params: { ...resolveParams(kind, getBasicComponent(kind)), ...params },
});
const stats = (over: Partial<NodeLiveStats>): NodeLiveStats => ({
  status: 'healthy', alert: null, inRps: 100, okRps: 100, errRps: 0, utilization: 0.4, utilizationLabel: 'CPU', queue: 0, latencyMs: 12, costPerMonth: 0, ...over,
});
const wire = (over: Partial<EdgeLiveStats>): EdgeLiveStats => ({ rps: 100, responseRps: 100, async: false, retryRps: 0, shortCircuitRps: 0, circuit: 'closed', ...over });

describe('sizing line under a node', () => {
  it('shows the size in the units engineers quote', () => {
    expect(sizingLine(node('server', { vcpu: 2, ramGb: 4 }))).toBe('2 vCPU · 4 GB');
    expect(sizingLine(node('trafficSource', { users: 1500, requestsPerSecond: 300 }))).toBe('1.5k users · 300 req/s');
    expect(sizingLine(node('cache', { memoryGb: 8, hitRatio: 0.85 }))).toBe('8 GB · 85% hit');
  });

  it('says "1 conn" for a single connection', () => {
    expect(sizingLine(node('relationalDb', { vcpu: 1, maxConnections: 1, readReplicas: 0 }))).toBe('1 vCPU · 1 conn');
  });

  it('counts shards, and replicas only when there are any', () => {
    expect(sizingLine(node('documentDb', { vcpu: 4, shards: 1 }))).toBe('4 vCPU · 1 shard');
    expect(sizingLine(node('relationalDb', { vcpu: 2, maxConnections: 100, readReplicas: 0 }))).toBe('2 vCPU · 100 conns');
    expect(sizingLine(node('relationalDb', { vcpu: 2, maxConnections: 100, readReplicas: 2 }))).toBe('2 vCPU · 100 conns · 2 replicas');
  });
});

describe('live lines under a node', () => {
  it('shows throughput with latency, or with the backlog or queue when work is piling up', () => {
    expect(liveLine('server', stats({}))).toBe('100/s · 12 ms');
    expect(liveLine('server', stats({ queue: 40 }))).toBe('100/s · 40 queued');
    expect(liveLine('queue', stats({ backlog: 2500 }))).toBe('100/s · 2.5k waiting');
    expect(liveLine('trafficSource', stats({}))).toBe('100 req/s sent');
  });

  it('lists failures, dead letters and stale replicas, and nothing for a healthy node', () => {
    expect(problemLine(stats({}))).toBe('');
    expect(problemLine(stats({ replicaLagMs: 50, staleReadRatio: 0 }))).toBe('');
    expect(problemLine(stats({ errRps: 25, deadLetters: 3 }))).toBe('25/s failed · 3 dead letters');
    expect(problemLine(stats({ replicaLagMs: 1500, staleReadRatio: 0.2 }))).toBe('1.5 s replica lag');
  });
});

describe('wire label', () => {
  it('names what travels on the wire when idle', () => {
    expect(wireLabel({ from: 'server', to: 'relationalDb' })).toBe('SQL');
    expect(wireLabel({ from: 'server', to: 'pubSub' })).toBe('publish');
    expect(wireLabel({ from: 'queue', to: 'worker' })).toBe('consume');
    expect(wireLabel({ from: 'trafficSource', to: 'loadBalancer' })).toBe('HTTPS');
  });

  it('is empty for support tools, whichever way the wire runs', () => {
    expect(wireLabel({ from: 'server', to: 'supportTool', policy: { retries: 3 } })).toBe('');
    expect(wireLabel({ from: 'supportTool', to: 'relationalDb' })).toBe('');
  });

  it('shows the resilience policy the user set instead', () => {
    expect(wireLabel({ from: 'server', to: 'externalApi', policy: { timeoutMs: 500, retries: 3, breakerErrorPct: 50 } })).toBe('500 ms timeout · 3× retry · breaker 50%');
  });

  it('shows live traffic during a simulation, and the circuit breaker first', () => {
    expect(wireLabel({ from: 'server', to: 'relationalDb', live: wire({}) })).toBe('100/s');
    expect(wireLabel({ from: 'queue', to: 'worker', live: wire({ async: true }) })).toBe('100 msg/s');
    expect(wireLabel({ from: 'server', to: 'externalApi', live: wire({ retryRps: 20 }) })).toBe('100/s · 20/s retries');
    expect(wireLabel({ from: 'server', to: 'externalApi', live: wire({ circuit: 'open' }) })).toBe('circuit open');
    expect(wireLabel({ from: 'server', to: 'externalApi', live: wire({ circuit: 'halfOpen' }) })).toBe('circuit half-open');
  });
});
