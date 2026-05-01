export interface EvalSpec {
  evalSpecVersion: '0.1';
  name: string;
  description?: string;
  model: ModelConfig;
  defaultGrading: GradingConfig;
  cases: EvalCase[];
  extensions?: {
    anthropic?: AnthropicExtensions;
  };
}

export interface ModelConfig {
  provider: string;
  model: string;
  maxTokens: number;
  systemPrompt?: string;
  temperature?: number;
}

export interface EvalCase {
  id: string;
  name?: string;
  input: string;
  expected?: string;
  grading?: GradingConfig;
}

export interface GradingConfig {
  mode: 'exact-match' | 'llm-as-judge';
  ignoreCase?: boolean;
  trimWhitespace?: boolean;
  rubric?: string;
  judgeModel?: string;
}

export interface AnthropicExtensions {
  promptCaching?: boolean;
  extendedThinking?: {
    enabled: boolean;
    budgetTokens?: number;
  };
}
