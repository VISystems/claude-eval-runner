export interface LLMClient {
  chat(params: ChatParams): Promise<ChatResult>;
  readonly provider: string;
}

export interface ChatParams {
  model: string;
  maxTokens: number;
  systemPrompt?: string;
  messages: Message[];
  temperature?: number;
  extensions?: ProviderExtensions;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResult {
  content: string;
  tokens: { input: number; output: number };
  metadata?: Record<string, unknown>;
}

export interface ClientConfig {
  apiKey?: string;
  endpoint?: string;
  region?: string;
  apiVersion?: string;
}

export interface ProviderExtensions {
  anthropic?: {
    promptCaching?: boolean;
    extendedThinking?: { enabled: boolean; budgetTokens?: number };
  };
  openai?: {
    structuredOutputs?: boolean;
    reasoningEffort?: 'low' | 'medium' | 'high';
  };
  google?: {
    grounding?: boolean;
    codeExecution?: boolean;
  };
  bedrock?: {
    guardrailId?: string;
    guardrailVersion?: string;
  };
  azure?: {
    contentFilterLevel?: string;
  };
}
