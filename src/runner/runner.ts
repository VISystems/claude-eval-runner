import type { EvalSpec } from '../spec/types.js';
import type { LLMClient } from '../client/types.js';
import type { CaseResult, RunResult } from './types.js';
import { createGrader } from '../grading/index.js';

export interface RunOptions {
  verbose: boolean;
  judgeClient?: LLMClient;
  onCaseStart?: (caseId: string, index: number, total: number) => void;
  onCaseEnd?: (result: CaseResult, index: number, total: number) => void;
}

export async function runEval(
  spec: EvalSpec,
  client: LLMClient,
  options: RunOptions,
): Promise<RunResult> {
  const cases: CaseResult[] = [];
  const startTime = Date.now();
  let totalInput = 0;
  let totalOutput = 0;

  const judgeClient = options.judgeClient ?? client;

  for (let i = 0; i < spec.cases.length; i++) {
    const evalCase = spec.cases[i]!;
    const gradingConfig = evalCase.grading ?? spec.defaultGrading;
    options.onCaseStart?.(evalCase.id, i, spec.cases.length);

    const caseStart = Date.now();
    let caseResult: CaseResult;

    try {
      const response = await client.chat({
        model: spec.model.model,
        maxTokens: spec.model.maxTokens,
        systemPrompt: spec.model.systemPrompt,
        messages: [{ role: 'user', content: evalCase.input }],
        temperature: spec.model.temperature,
        extensions: spec.extensions,
      });

      const grader = createGrader(gradingConfig.mode, judgeClient);
      const grade = await grader.grade({
        input: evalCase.input,
        actual: response.content,
        expected: evalCase.expected,
        gradingConfig,
      });

      totalInput += response.tokens.input;
      totalOutput += response.tokens.output;
      if (grade.gradingTokens) {
        totalInput += grade.gradingTokens.input;
        totalOutput += grade.gradingTokens.output;
      }

      caseResult = {
        caseId: evalCase.id,
        caseName: evalCase.name,
        input: evalCase.input,
        expected: evalCase.expected,
        actual: response.content,
        grade,
        durationMs: Date.now() - caseStart,
        tokens: response.tokens,
      };
    } catch (err) {
      caseResult = {
        caseId: evalCase.id,
        caseName: evalCase.name,
        input: evalCase.input,
        actual: '',
        grade: { pass: false, reason: `Error: ${(err as Error).message}` },
        durationMs: Date.now() - caseStart,
        tokens: { input: 0, output: 0 },
        error: (err as Error).message,
      };
    }

    cases.push(caseResult);
    options.onCaseEnd?.(caseResult, i, spec.cases.length);
  }

  const passed = cases.filter((c) => c.grade.pass && !c.error).length;
  const errored = cases.filter((c) => c.error).length;
  const failed = cases.length - passed - errored;

  return {
    specName: spec.name,
    specVersion: spec.evalSpecVersion,
    model: spec.model.model,
    provider: spec.model.provider,
    totalCases: cases.length,
    passed,
    failed,
    errored,
    durationMs: Date.now() - startTime,
    cases,
    totalTokens: { input: totalInput, output: totalOutput },
  };
}
