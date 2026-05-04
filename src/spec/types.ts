import type { ProviderExtensions } from '../client/types.js';

export type Provider = 'anthropic' | 'openai' | 'google' | 'bedrock' | 'azure' | 'self-hosted';

export interface EvalSpec {
  evalSpecVersion: '0.1' | '0.2';
  name: string;
  description?: string;
  model: ModelConfig;
  defaultGrading: GradingConfig;
  cases: EvalCase[];
  extensions?: ProviderExtensions;
  cloud?: CloudConfig;
}

export interface ModelConfig {
  provider: Provider;
  model: string;
  maxTokens: number;
  systemPrompt?: string;
  temperature?: number;
  endpoint?: string;
}

export interface EvalCase {
  id: string;
  name?: string;
  input: string;
  expected?: string;
  grading?: GradingConfig;
}

export interface GradingConfig {
  mode: 'exact-match' | 'llm-as-judge' | 'semantic-similarity';
  ignoreCase?: boolean;
  trimWhitespace?: boolean;
  rubric?: string;
  judgeModel?: string;
  judgeProvider?: string;
}

export interface CloudConfig {
  orgId?: string;
  projectId?: string;
}

/** @deprecated Use ProviderExtensions.anthropic instead */
export interface AnthropicExtensions {
  promptCaching?: boolean;
  extendedThinking?: {
    enabled: boolean;
    budgetTokens?: number;
  };
}
