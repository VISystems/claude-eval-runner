import { describe, it, expect } from 'vitest';
import { LlmAsJudgeGrader } from '../../../src/grading/llm-as-judge.js';
import type { LLMClient } from '../../../src/client/types.js';

function mockClient(responseText: string): LLMClient {
  return {
    provider: 'anthropic',
    async chat() {
      return { content: responseText, tokens: { input: 100, output: 50 } };
    },
  };
}

const judgeConfig = { mode: 'llm-as-judge' as const, rubric: 'Check quality.' };

describe('LlmAsJudgeGrader', () => {
  it('parses PASS verdict', async () => {
    const grader = new LlmAsJudgeGrader(mockClient('PASS\nGood answer.'));
    const result = await grader.grade({
      input: 'q', actual: 'a', gradingConfig: judgeConfig,
    });
    expect(result.pass).toBe(true);
    expect(result.reason).toBe('Good answer.');
    expect(result.gradingTokens).toEqual({ input: 100, output: 50 });
  });

  it('parses FAIL verdict', async () => {
    const grader = new LlmAsJudgeGrader(mockClient('FAIL\nBad answer.'));
    const result = await grader.grade({
      input: 'q', actual: 'a', gradingConfig: judgeConfig,
    });
    expect(result.pass).toBe(false);
    expect(result.reason).toBe('Bad answer.');
  });

  it('handles verdict with extra whitespace', async () => {
    const grader = new LlmAsJudgeGrader(mockClient('  PASS  \nLooks good.'));
    const result = await grader.grade({
      input: 'q', actual: 'a', gradingConfig: judgeConfig,
    });
    expect(result.pass).toBe(true);
  });

  it('treats ambiguous verdict as FAIL', async () => {
    const grader = new LlmAsJudgeGrader(mockClient('MAYBE\nNot sure.'));
    const result = await grader.grade({
      input: 'q', actual: 'a', gradingConfig: judgeConfig,
    });
    expect(result.pass).toBe(false);
  });

  it('includes expected in judge prompt when provided', async () => {
    let capturedMessages: any[] = [];
    const client: LLMClient = {
      provider: 'anthropic',
      async chat(params) {
        capturedMessages = params.messages;
        return { content: 'PASS\nOK', tokens: { input: 100, output: 50 } };
      },
    };
    const grader = new LlmAsJudgeGrader(client);
    await grader.grade({
      input: 'q', actual: 'a', expected: 'e', gradingConfig: judgeConfig,
    });
    const userMsg = capturedMessages[0]?.content ?? '';
    expect(userMsg).toContain('## Expected');
    expect(userMsg).toContain('e');
  });
});
