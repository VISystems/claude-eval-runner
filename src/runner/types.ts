import type { GradeResult } from '../grading/types.js';

export interface CaseResult {
  caseId: string;
  caseName?: string;
  input: string;
  expected?: string;
  actual: string;
  grade: GradeResult;
  durationMs: number;
  tokens: { input: number; output: number };
  error?: string;
}

export interface RunResult {
  specName: string;
  specVersion: string;
  model: string;
  provider: string;
  totalCases: number;
  passed: number;
  failed: number;
  errored: number;
  durationMs: number;
  cases: CaseResult[];
  totalTokens: { input: number; output: number };
}
