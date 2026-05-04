import type { LLMClient, ChatParams, ChatResult, ClientConfig } from './types.js';

export class GoogleLLMClient implements LLMClient {
  readonly provider = 'google';
  private genAI: any;

  constructor(private config?: ClientConfig) {}

  private async getGenAI() {
    if (!this.genAI) {
      try {
        const mod = await import('@google/generative-ai');
        const apiKey = this.config?.apiKey ?? process.env.GOOGLE_AI_API_KEY;
        if (!apiKey) throw new Error('GOOGLE_AI_API_KEY not set');
        this.genAI = new mod.GoogleGenerativeAI(apiKey);
      } catch (err) {
        if ((err as Error).message?.includes('GOOGLE_AI_API_KEY')) throw err;
        throw new Error(
          'Google Generative AI SDK not installed. Run: pnpm add @google/generative-ai',
        );
      }
    }
    return this.genAI;
  }

  async chat(params: ChatParams): Promise<ChatResult> {
    const genAI = await this.getGenAI();
    const { model, maxTokens, systemPrompt, messages, temperature, extensions } = params;

    const genModel = genAI.getGenerativeModel({
      model,
      ...(systemPrompt ? { systemInstruction: systemPrompt } : {}),
    });

    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const result = await genModel.generateContent({
      contents,
      generationConfig: {
        maxOutputTokens: maxTokens,
        ...(temperature !== undefined ? { temperature } : {}),
      },
    });

    const response = result.response;
    const text = response.text();
    const usage = response.usageMetadata;

    return {
      content: text,
      tokens: {
        input: usage?.promptTokenCount ?? 0,
        output: usage?.candidatesTokenCount ?? 0,
      },
    };
  }
}

export function createClient(config?: ClientConfig): LLMClient {
  return new GoogleLLMClient(config);
}
