import type { Grader, GradeResult } from './types.js';
import type { GradingConfig } from '../spec/types.js';

export class ExactMatchGrader implements Grader {
  async grade({
    actual,
    expected,
    gradingConfig,
  }: {
    input: string;
    actual: string;
    expected?: string;
    gradingConfig: GradingConfig;
  }): Promise<GradeResult> {
    if (expected === undefined) {
      return { pass: false, reason: 'No expected value provided for exact-match grading' };
    }

    let a = actual;
    let e = expected;

    if (gradingConfig.trimWhitespace !== false) {
      a = a.trim();
      e = e.trim();
    }

    if (gradingConfig.ignoreCase) {
      a = a.toLowerCase();
      e = e.toLowerCase();
    }

    const pass = a === e;
    return {
      pass,
      reason: pass ? 'Exact match' : `Expected "${expected}", got "${actual}"`,
    };
  }
}
