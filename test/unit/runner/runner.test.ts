import { describe, it, expect } from 'vitest';
import { runEval } from '../../../src/runner/runner.js';
import type { EvalSpec } from '../../../src/spec/types.js';
import type { LLMClient } from '../../../src/client/types.js';

function createSpec(overrides: Partial<EvalSpec> = {}): EvalSpec {
  return {
    evalSpecVersion: '0.1',
    name: 'Test Suite',
    model: { provider: 'anthropic', model: 'test-model', maxTokens: 100 },
    defaultGrading: { mode: 'exact-match' },
    cases: [
      { id: 'c1', input: 'q1', expected: 'a1' },
      { id: 'c2', input: 'q2', expected: 'a2' },
    ],
    ...overrides,
  };
}

function createMockClient(responses: string[]): LLMClient {
  let idx = 0;
  return {
    provider: 'anthropic',
    async chat() {
      const content = responses[idx] ?? '';
      idx++;
      return { content, tokens: { input: 10, output: 5 } };
    },
  };
}

describe('runEval', () => {
  it('runs all cases and returns results', async () => {
    const result = await runEval(createSpec(), createMockClient(['a1', 'a2']), { verbose: false });
    expect(result.totalCases).toBe(2);
    expect(result.passed).toBe(2);
    expect(result.failed).toBe(0);
    expect(result.cases).toHaveLength(2);
  });

  it('reports failed cases', async () => {
    const result = await runEval(createSpec(), createMockClient(['a1', 'wrong']), { verbose: false });
    expect(result.passed).toBe(1);
    expect(result.failed).toBe(1);
  });

  it('continues after errors', async () => {
    let callCount = 0;
    const client: LLMClient = {
      provider: 'anthropic',
      async chat() {
        callCount++;
        if (callCount === 1) throw new Error('API error');
        return { content: 'a2', tokens: { input: 10, output: 5 } };
      },
    };
    const result = await runEval(createSpec(), client, { verbose: false });
    expect(result.totalCases).toBe(2);
    expect(result.errored).toBe(1);
    expect(result.passed).toBe(1);
    expect(result.cases[0]!.error).toBe('API error');
  });

  it('fires callbacks', async () => {
    const starts: string[] = [];
    const ends: string[] = [];
    await runEval(createSpec(), createMockClient(['a1', 'a2']), {
      verbose: true,
      onCaseStart: (id) => starts.push(id),
      onCaseEnd: (r) => ends.push(r.caseId),
    });
    expect(starts).toEqual(['c1', 'c2']);
    expect(ends).toEqual(['c1', 'c2']);
  });

  it('accumulates tokens', async () => {
    const result = await runEval(createSpec(), createMockClient(['a1', 'a2']), { verbose: false });
    expect(result.totalTokens.input).toBe(20);
    expect(result.totalTokens.output).toBe(10);
  });
});
