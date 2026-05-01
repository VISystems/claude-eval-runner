import type { AnthropicClient } from '../client/anthropic.js';
import type { GradingConfig } from '../spec/types.js';
import type { Grader } from './types.js';
import { ExactMatchGrader } from './exact-match.js';
import { LlmAsJudgeGrader } from './llm-as-judge.js';

export function createGrader(mode: GradingConfig['mode'], client: AnthropicClient): Grader {
  switch (mode) {
    case 'exact-match':
      return new ExactMatchGrader();
    case 'llm-as-judge':
      return new LlmAsJudgeGrader(client);
  }
}
