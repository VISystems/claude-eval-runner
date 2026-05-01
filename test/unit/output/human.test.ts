import { describe, it, expect } from 'vitest';
import { HumanFormatter } from '../../../src/output/human.js';
import type { RunResult } from '../../../src/runner/types.js';

const formatter = new HumanFormatter();

function makeResult(overrides: Partial<RunResult> = {}): RunResult {
  return {
    specName: 'Test Suite', specVersion: '0.1', model: 'test-model', provider: 'anthropic',
    totalCases: 2, passed: 1, failed: 1, errored: 0, durationMs: 3200,
    cases: [
      { caseId: 'c1', caseName: 'Pass case', input: 'q', actual: 'a', expected: 'a',
        grade: { pass: true, reason: 'Exact match' }, durationMs: 1200, tokens: { input: 10, output: 5 } },
      { caseId: 'c2', caseName: 'Fail case', input: 'q', actual: 'wrong', expected: 'right',
        grade: { pass: false, reason: 'Expected "right", got "wrong"' }, durationMs: 2000, tokens: { input: 10, output: 5 } },
    ],
    totalTokens: { input: 20, output: 10 },
    ...overrides,
  };
}

describe('HumanFormatter', () => {
  it('includes suite name and model', () => {
    const output = formatter.format(makeResult());
    expect(output).toContain('Test Suite');
    expect(output).toContain('test-model');
  });

  it('shows PASS and FAIL', () => {
    const output = formatter.format(makeResult());
    expect(output).toContain('PASS');
    expect(output).toContain('FAIL');
  });

  it('shows expected/actual on failure', () => {
    const output = formatter.format(makeResult());
    expect(output).toContain('Expected: "right"');
    expect(output).toContain('Actual:   "wrong"');
  });

  it('shows summary counts', () => {
    const output = formatter.format(makeResult());
    expect(output).toContain('1 passed');
    expect(output).toContain('1 failed');
  });

  it('shows token counts', () => {
    const output = formatter.format(makeResult());
    expect(output).toContain('20');
    expect(output).toContain('10');
  });
});
