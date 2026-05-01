import { describe, it, expect } from 'vitest';
import { JsonFormatter } from '../../../src/output/json.js';
import type { RunResult } from '../../../src/runner/types.js';

const formatter = new JsonFormatter();

const result: RunResult = {
  specName: 'Test', specVersion: '0.1', model: 'm', provider: 'p',
  totalCases: 1, passed: 1, failed: 0, errored: 0, durationMs: 100,
  cases: [{ caseId: 'c1', input: 'q', actual: 'a', expected: 'a',
    grade: { pass: true, reason: 'OK' }, durationMs: 100, tokens: { input: 5, output: 3 } }],
  totalTokens: { input: 5, output: 3 },
};

describe('JsonFormatter', () => {
  it('produces valid JSON', () => {
    const output = formatter.format(result);
    const parsed = JSON.parse(output);
    expect(parsed.specName).toBe('Test');
    expect(parsed.cases).toHaveLength(1);
  });

  it('round-trips the result', () => {
    const parsed = JSON.parse(formatter.format(result));
    expect(parsed).toEqual(result);
  });
});
