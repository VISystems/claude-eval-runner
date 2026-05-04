import type { LLMClient } from '../client/types.js';
import type { Grader, GradeResult } from './types.js';
import type { GradingConfig } from '../spec/types.js';

export class LlmAsJudgeGrader implements Grader {
  constructor(private client: LLMClient, private defaultRubric?: string) {}

  async grade({
    input,
    actual,
    expected,
    gradingConfig,
  }: {
    input: string;
    actual: string;
    expected?: string;
    gradingConfig: GradingConfig;
  }): Promise<GradeResult> {
    const rubric = gradingConfig.rubric ?? this.defaultRubric ?? 'Evaluate the response quality.';
    const judgePrompt = buildJudgePrompt(rubric, input, actual, expected);
    const model = gradingConfig.judgeModel ?? 'claude-sonnet-4-20250514';

    const response = await this.client.chat({
      model,
      maxTokens: 1024,
      systemPrompt:
        'You are an eval judge. Evaluate the response against the rubric. ' +
        'Your first line MUST be exactly "PASS" or "FAIL". Follow with your reasoning.',
      messages: [{ role: 'user', content: judgePrompt }],
      temperature: 0,
    });

    const lines = response.content.trim().split('\n');
    const verdict = lines[0]?.trim().toUpperCase();
    const pass = verdict === 'PASS';
    const reason = lines.slice(1).join('\n').trim() || (pass ? 'Judge passed' : 'Judge failed');

    return {
      pass,
      reason,
      judgeResponse: response.content,
      gradingTokens: response.tokens,
    };
  }
}

function buildJudgePrompt(
  rubric: string,
  input: string,
  actual: string,
  expected?: string,
): string {
  let prompt = `## Rubric\n${rubric}\n\n## Input\n${input}\n\n## Response\n${actual}`;
  if (expected) {
    prompt += `\n\n## Expected\n${expected}`;
  }
  return prompt;
}
