import type { LLMClient, ChatParams, ChatResult, ClientConfig } from './types.js';

export class SelfHostedLLMClient implements LLMClient {
  readonly provider = 'self-hosted';
  private sdk: any;

  constructor(private config?: ClientConfig) {}

  private async getSdk() {
    if (!this.sdk) {
      try {
        const mod = await import('openai');
        const OpenAI = mod.default;
        const endpoint = this.config?.endpoint ?? process.env.LLM_ENDPOINT;

        if (!endpoint) {
          throw new Error(
            'No endpoint configured. Set LLM_ENDPOINT env var or pass endpoint in config.',
          );
        }

        this.sdk = new OpenAI({
          apiKey: this.config?.apiKey ?? process.env.LLM_API_KEY ?? 'not-needed',
          baseURL: endpoint,
        });
      } catch (err) {
        if ((err as Error).message?.includes('endpoint')) throw err;
        throw new Error(
          'OpenAI SDK not installed (required for self-hosted). Run: pnpm add openai',
        );
      }
    }
    return this.sdk;
  }

  async chat(params: ChatParams): Promise<ChatResult> {
    const sdk = await this.getSdk();
    const { model, maxTokens, systemPrompt, messages, temperature } = params;

    const openaiMessages: any[] = [];
    if (systemPrompt) {
      openaiMessages.push({ role: 'system', content: systemPrompt });
    }
    for (const m of messages) {
      openaiMessages.push({ role: m.role, content: m.content });
    }

    const completion = await sdk.chat.completions.create({
      model,
      messages: openaiMessages,
      max_tokens: maxTokens,
      ...(temperature !== undefined ? { temperature } : {}),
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
  return new SelfHostedLLMClient(config);
}
