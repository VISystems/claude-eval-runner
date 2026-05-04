import type { LLMClient, ChatParams, ChatResult, ClientConfig } from './types.js';

export class OpenAILLMClient implements LLMClient {
  readonly provider = 'openai';
  private sdk: any;

  constructor(private config?: ClientConfig) {}

  private async getSdk() {
    if (!this.sdk) {
      try {
        const mod = await import('openai');
        const OpenAI = mod.default;
        this.sdk = new OpenAI({
          apiKey: this.config?.apiKey ?? process.env.OPENAI_API_KEY,
        });
      } catch {
        throw new Error('OpenAI SDK not installed. Run: pnpm add openai');
      }
    }
    return this.sdk;
  }

  async chat(params: ChatParams): Promise<ChatResult> {
    const sdk = await this.getSdk();
    const { model, maxTokens, systemPrompt, messages, temperature, extensions } = params;

    const openaiMessages: any[] = [];
    if (systemPrompt) {
      openaiMessages.push({ role: 'developer', content: systemPrompt });
    }
    for (const m of messages) {
      openaiMessages.push({ role: m.role, content: m.content });
    }

    const completion = await sdk.chat.completions.create({
      model,
      messages: openaiMessages,
      max_tokens: maxTokens,
      ...(temperature !== undefined ? { temperature } : {}),
      ...(extensions?.openai?.reasoningEffort
        ? { reasoning_effort: extensions.openai.reasoningEffort }
        : {}),
    });

    const choice = completion.choices[0];
    const content = choice?.message?.content ?? '';

    return {
      content,
      tokens: {
        input: completion.usage?.prompt_tokens ?? 0,
        output: completion.usage?.completion_tokens ?? 0,
      },
    };
  }
}

export function createClient(config?: ClientConfig): LLMClient {
  return new OpenAILLMClient(config);
}
