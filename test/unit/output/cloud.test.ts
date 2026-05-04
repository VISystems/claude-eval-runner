import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CloudSink } from '../../../src/output/cloud.js';
import type { RunResult } from '../../../src/runner/types.js';

const mockResult: RunResult = {
  specName: 'Test',
  specVersion: '0.2',
  model: 'gpt-4o',
  provider: 'openai',
  totalCases: 1,
  passed: 1,
  failed: 0,
  errored: 0,
  durationMs: 100,
  cases: [],
  totalTokens: { input: 10, output: 5 },
};

describe('CloudSink', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200 });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('sends correct payload to Eval Cloud API', async () => {
    const sink = new CloudSink({
      orgId: 'org_123',
      projectId: 'proj_abc',
      apiUrl: 'https://api.test.com',
      apiToken: 'token_xyz',
    });

    await sink.write(mockResult);

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://api.test.com/api/v1/eval-runs/ingest',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer token_xyz',
        },
      }),
    );

    const body = JSON.parse((globalThis.fetch as any).mock.calls[0][1].body);
    expect(body.orgId).toBe('org_123');
    expect(body.projectId).toBe('proj_abc');
    expect(body.result).toEqual(mockResult);
    expect(body.timestamp).toBeDefined();
  });

  it('warns but does not throw on missing token', async () => {
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const sink = new CloudSink({ orgId: 'org_123', apiToken: '' });

    await sink.write(mockResult);

    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(stderrSpy).toHaveBeenCalledWith(
      expect.stringContaining('EVAL_CLOUD_API_TOKEN not set'),
    );
    stderrSpy.mockRestore();
  });

  it('warns but does not throw on network error', async () => {
    (globalThis.fetch as any).mockRejectedValue(new Error('network down'));
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const sink = new CloudSink({ orgId: 'org_123', apiToken: 'tok' });

    await sink.write(mockResult);

    expect(stderrSpy).toHaveBeenCalledWith(
      expect.stringContaining('network down'),
    );
    stderrSpy.mockRestore();
  });

  it('warns on non-OK response', async () => {
    (globalThis.fetch as any).mockResolvedValue({ ok: false, status: 401 });
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const sink = new CloudSink({ orgId: 'org_123', apiToken: 'tok' });

    await sink.write(mockResult);

    expect(stderrSpy).toHaveBeenCalledWith(
      expect.stringContaining('401'),
    );
    stderrSpy.mockRestore();
  });
});
