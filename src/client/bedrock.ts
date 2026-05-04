import type { LLMClient, ChatParams, ChatResult, ClientConfig } from './types.js';

export class BedrockLLMClient implements LLMClient {
  readonly provider = 'bedrock';
  private client: any;

  constructor(private config?: ClientConfig) {}

  private async getClient() {
    if (!this.client) {
      try {
        const mod = await import('@aws-sdk/client-bedrock-runtime');
        this.client = new mod.BedrockRuntimeClient({
          region: this.config?.region ?? process.env.AWS_REGION ?? 'us-east-1',
        });
        this._ConverseCommand = mod.ConverseCommand;
      } catch {
        throw new Error(
          'AWS Bedrock SDK not installed. Run: pnpm add @aws-sdk/client-bedrock-runtime',
        );
      }
    }
    return this.client;
  }

  private _ConverseCommand: any;

  async chat(params: ChatParams): Promise<ChatResult> {
    const client = await this.getClient();
    const { model, maxTokens, systemPrompt, messages, temperature, extensions } = params;

    const bedrockMessages = messages.map((m) => ({
      role: m.role,
      content: [{ text: m.content }],
    }));

    const command = new this._ConverseCommand({
      modelId: model,
      messages: bedrockMessages,
      ...(systemPrompt ? { system: [{ text: systemPrompt }] } : {}),
      inferenceConfig: {
        maxTokens,
        ...(temperature !== undefined ? { temperature } : {}),
      },
      ...(extensions?.bedrock?.guardrailId
        ? {
            guardrailConfig: {
              guardrailIdentifier: extensions.bedrock.guardrailId,
              guardrailVersion: extensions.bedrock.guardrailVersion ?? 'DRAFT',
            },
          }
        : {}),
    });

    const response = await client.send(command);
    const text =
      response.output?.message?.content
        ?.filter((b: any) => b.text)
        .map((b: any) => b.text)
        .join('') ?? '';

    return {
      content: text,
      tokens: {
        input: response.usage?.inputTokens ?? 0,
        output: response.usage?.outputTokens ?? 0,
      },
    };
  }
}

export function createClient(config?: ClientConfig): LLMClient {
  return new BedrockLLMClient(config);
}
