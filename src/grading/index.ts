import type { LLMClient } from '../client/types.js';
import type { GradingConfig } from '../spec/types.js';
import type { Grader } from './types.js';
import { ExactMatchGrader } from './exact-match.js';
import { LlmAsJudgeGrader } from './llm-as-judge.js';

const SEMANTIC_SIMILARITY_RUBRIC =
  'Compare the response with the expected output for semantic equivalence. ' +
  'They do not need to be word-for-word identical, but they must convey the same meaning, ' +
  'cover the same key points, and reach the same conclusions. ' +
  'Minor differences in phrasing, formatting, or level of detail are acceptable. ' +
  'PASS if semantically equivalent. FAIL if the meaning differs.';

export function createGrader(mode: GradingConfig['mode'], client: LLMClient): Grader {
  switch (mode) {
    case 'exact-match':
      return new ExactMatchGrader();
    case 'llm-as-judge':
      return new LlmAsJudgeGrader(client);
    case 'semantic-similarity':
      return new LlmAsJudgeGrader(client, SEMANTIC_SIMILARITY_RUBRIC);
  }
}
