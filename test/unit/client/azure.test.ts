import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AzureLLMClient } from '../../../src/client/azure.js';

const mockCreate = vi.fn();

vi.mock('openai', () => {
  return {
    default: class OpenAI {
      chat = { completions: { create: mockCreate } };
      constructor(public opts: any) {}
    },
  };
});

describe('AzureLLMClient', () => {
  beforeEach(() => {
    mockCreate.mockReset();
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: 'Hello from Azure' } }],
      usage: { prompt_tokens: 18, completion_tokens: 7 },
    });
  });

  it('returns content and tokens', async () => {
    const client = new AzureLLMClient({
      apiKey: 'az-key',
      endpoint: 'https://myinstance.openai.azure.com',
    });
    const result = await client.chat({
      model: 'gpt-4o',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'test' }],
    });
    expect(result.content).toBe('Hello from Azure');
    expect(result.tokens).toEqual({ input: 18, output: 7 });
  });

  it('passes system prompt as system role', async () => {
    const client = new AzureLLMClient({
      apiKey: 'az-key',
      endpoint: 'https://myinstance.openai.azure.com',
    });
    await client.chat({
      model: 'gpt-4o',
      maxTokens: 100,
      systemPrompt: 'You are helpful',
      messages: [{ role: 'user', content: 'test' }],
    });
    const call = mockCreate.mock.calls[0][0];
    expect(call.messages[0]).toEqual({ role: 'system', content: 'You are helpful' });
  });

  it('has correct provider', () => {
    const client = new AzureLLMClient({
      apiKey: 'az-key',
      endpoint: 'https://myinstance.openai.azure.com',
    });
    expect(client.provider).toBe('azure');
  });
});
