import type { LLMClient, ChatParams, ChatResult, ClientConfig } from './types.js';

export class AnthropicLLMClient implements LLMClient {
  readonly provider = 'anthropic';
  private sdk: any;

  constructor(private config?: ClientConfig) {}

  private async getSdk() {
    if (!this.sdk) {
      try {
        const mod = await import('@anthropic-ai/sdk');
        const Anthropic = mod.default;
        this.sdk = new Anthropic({ apiKey: this.config?.apiKey });
      } catch {
        throw new Error(
          'Anthropic SDK not installed. Run: pnpm add @anthropic-ai/sdk',
        );
      }
    }
    return this.sdk;
  }

  async chat(params: ChatParams): Promise<ChatResult> {
    const sdk = await this.getSdk();
    const { model, maxTokens, systemPrompt, messages, temperature, extensions } = params;

    const response = await sdk.messages.create({
      model,
      max_tokens: maxTokens,
      ...(systemPrompt ? { system: systemPrompt } : {}),
      ...(temperature !== undefined ? { temperature } : {}),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    const text = response.content
      .filter((b: any) => b.type === 'text')
      .map((b: any) => b.text)
      .join('');

    return {
      content: text,
      tokens: {
        input: response.usage.input_tokens,
        output: response.usage.output_tokens,
      },
    };
  }
}

export function createAnthropicClient(config?: ClientConfig): LLMClient {
  return new AnthropicLLMClient(config);
}
