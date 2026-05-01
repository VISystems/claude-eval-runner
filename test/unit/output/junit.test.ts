import { describe, it, expect } from 'vitest';
import { JunitFormatter } from '../../../src/output/junit.js';
import type { RunResult } from '../../../src/runner/types.js';

const formatter = new JunitFormatter();

const result: RunResult = {
  specName: 'Test Suite', specVersion: '0.1', model: 'm', provider: 'p',
  totalCases: 3, passed: 1, failed: 1, errored: 1, durationMs: 3000,
  cases: [
    { caseId: 'c1', caseName: 'Pass', input: 'q', actual: 'a', expected: 'a',
      grade: { pass: true, reason: 'OK' }, durationMs: 1000, tokens: { input: 5, output: 3 } },
    { caseId: 'c2', caseName: 'Fail', input: 'q', actual: 'wrong', expected: 'right',
      grade: { pass: false, reason: 'Mismatch' }, durationMs: 1000, tokens: { input: 5, output: 3 } },
    { caseId: 'c3', caseName: 'Error', input: 'q', actual: '',
      grade: { pass: false, reason: 'Error: boom' }, durationMs: 1000, tokens: { input: 0, output: 0 }, error: 'boom' },
  ],
  totalTokens: { input: 10, output: 6 },
};

describe('JunitFormatter', () => {
  it('produces XML with correct structure', () => {
    const output = formatter.format(result);
    expect(output).toContain('<?xml version="1.0"');
    expect(output).toContain('<testsuite');
    expect(output).toContain('tests="3"');
    expect(output).toContain('failures="1"');
    expect(output).toContain('errors="1"');
  });

  it('includes testcase elements', () => {
    const output = formatter.format(result);
    expect(output).toContain('<testcase name="Pass"');
    expect(output).toContain('<testcase name="Fail"');
    expect(output).toContain('<testcase name="Error"');
  });

  it('includes failure element for failed cases', () => {
    const output = formatter.format(result);
    expect(output).toContain('<failure');
  });

  it('includes error element for errored cases', () => {
    const output = formatter.format(result);
    expect(output).toContain('<error');
    expect(output).toContain('boom');
  });

  it('escapes XML special characters', () => {
    const specialResult: RunResult = {
      ...result,
      specName: 'Test & <Suite>',
      cases: [{ ...result.cases[0]!, caseName: 'Case "1"' }],
      totalCases: 1, passed: 1, failed: 0, errored: 0,
    };
    const output = formatter.format(specialResult);
    expect(output).toContain('&amp;');
    expect(output).toContain('&lt;');
    expect(output).toContain('&quot;');
  });
});
