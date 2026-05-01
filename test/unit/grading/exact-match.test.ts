import { describe, it, expect } from 'vitest';
import { ExactMatchGrader } from '../../../src/grading/exact-match.js';

const grader = new ExactMatchGrader();
const baseConfig = { mode: 'exact-match' as const };

describe('ExactMatchGrader', () => {
  it('passes on exact match', async () => {
    const result = await grader.grade({
      input: 'q', actual: 'hello', expected: 'hello', gradingConfig: baseConfig,
    });
    expect(result.pass).toBe(true);
  });

  it('fails on mismatch', async () => {
    const result = await grader.grade({
      input: 'q', actual: 'world', expected: 'hello', gradingConfig: baseConfig,
    });
    expect(result.pass).toBe(false);
  });

  it('trims whitespace by default', async () => {
    const result = await grader.grade({
      input: 'q', actual: '  hello  ', expected: 'hello', gradingConfig: baseConfig,
    });
    expect(result.pass).toBe(true);
  });

  it('respects trimWhitespace: false', async () => {
    const result = await grader.grade({
      input: 'q', actual: '  hello  ', expected: 'hello',
      gradingConfig: { ...baseConfig, trimWhitespace: false },
    });
    expect(result.pass).toBe(false);
  });

  it('respects ignoreCase: true', async () => {
    const result = await grader.grade({
      input: 'q', actual: 'HELLO', expected: 'hello',
      gradingConfig: { ...baseConfig, ignoreCase: true },
    });
    expect(result.pass).toBe(true);
  });

  it('is case-sensitive by default', async () => {
    const result = await grader.grade({
      input: 'q', actual: 'HELLO', expected: 'hello', gradingConfig: baseConfig,
    });
    expect(result.pass).toBe(false);
  });

  it('fails when expected is undefined', async () => {
    const result = await grader.grade({
      input: 'q', actual: 'hello', expected: undefined, gradingConfig: baseConfig,
    });
    expect(result.pass).toBe(false);
  });
});
