import Anthropic from '@anthropic-ai/sdk';
import type { AnthropicExtensions } from '../spec/types.js';

export interface AnthropicClient {
  createMessage(params: {
    model: string;
    maxTokens: number;
    systemPrompt?: string;
    userMessage: string;
    temperature?: number;
    extensions?: { anthropic?: AnthropicExtensions };
  }): Promise<{
    content: string;
    tokens: { input: number; output: number };
  }>;
}

export function createAnthropicClient(apiKey?: string): AnthropicClient {
  const sdk = new Anthropic({ apiKey });

  return {
    async createMessage({ model, maxTokens, systemPrompt, userMessage, temperature }) {
      const response = await sdk.messages.create({
        model,
        max_tokens: maxTokens,
        ...(systemPrompt ? { system: systemPrompt } : {}),
        ...(temperature !== undefined ? { temperature } : {}),
        messages: [{ role: 'user', content: userMessage }],
      });

      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('');

      return {
        content: text,
        tokens: {
          input: response.usage.input_tokens,
          output: response.usage.output_tokens,
        },
      };
    },
  };
}
