import type { GradingConfig } from '../spec/types.js';

export interface GradeResult {
  pass: boolean;
  reason: string;
  judgeResponse?: string;
  gradingTokens?: { input: number; output: number };
}

export interface Grader {
  grade(params: {
    input: string;
    actual: string;
    expected?: string;
    gradingConfig: GradingConfig;
  }): Promise<GradeResult>;
}
