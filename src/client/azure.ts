import type { LLMClient, ChatParams, ChatResult, ClientConfig } from './types.js';

export class AzureLLMClient implements LLMClient {
  readonly provider = 'azure';
  private sdk: any;

  constructor(private config?: ClientConfig) {}

  private async getSdk() {
    if (!this.sdk) {
      try {
        const mod = await import('openai');
        const OpenAI = mod.default;
        const endpoint = this.config?.endpoint ?? process.env.AZURE_OPENAI_ENDPOINT;
        const apiKey = this.config?.apiKey ?? process.env.AZURE_OPENAI_API_KEY;
        const apiVersion = this.config?.apiVersion ?? process.env.AZURE_OPENAI_API_VERSION ?? '2024-10-21';

        if (!endpoint) throw new Error('AZURE_OPENAI_ENDPOINT not set');
        if (!apiKey) throw new Error('AZURE_OPENAI_API_KEY not set');

        this.sdk = new OpenAI({
          apiKey,
          baseURL: `${endpoint}/openai/deployments`,
          defaultQuery: { 'api-version': apiVersion },
          defaultHeaders: { 'api-key': apiKey },
        });
      } catch (err) {
        if ((err as Error).message?.includes('AZURE_OPENAI_')) throw err;
        throw new Error(
          'OpenAI SDK not installed (required for Azure). Run: pnpm add openai',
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
  return new AzureLLMClient(config);
}
