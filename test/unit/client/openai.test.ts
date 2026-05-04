import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpenAILLMClient } from '../../../src/client/openai.js';

vi.mock('openai', () => {
  const mockCreate = vi.fn();
  return {
    default: class OpenAI {
      chat = { completions: { create: mockCreate } };
      static _mockCreate = mockCreate;
    },
  };
});

async function getMockCreate() {
  const mod = await import('openai');
  return (mod.default as any)._mockCreate;
}

describe('OpenAILLMClient', () => {
  beforeEach(async () => {
    const mockCreate = await getMockCreate();
    mockCreate.mockReset();
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: 'Hello from OpenAI' } }],
      usage: { prompt_tokens: 15, completion_tokens: 8 },
    });
  });

  it('returns content and tokens', async () => {
    const client = new OpenAILLMClient({ apiKey: 'test-key' });
    const result = await client.chat({
      model: 'gpt-4o',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'test' }],
    });
    expect(result.content).toBe('Hello from OpenAI');
    expect(result.tokens).toEqual({ input: 15, output: 8 });
  });

  it('passes system prompt as developer role', async () => {
    const mockCreate = await getMockCreate();
    const client = new OpenAILLMClient({ apiKey: 'test-key' });
    await client.chat({
      model: 'gpt-4o',
      maxTokens: 100,
      systemPrompt: 'You are helpful',
      messages: [{ role: 'user', content: 'test' }],
    });
    const call = mockCreate.mock.calls[0][0];
    expect(call.messages[0]).toEqual({ role: 'developer', content: 'You are helpful' });
  });

  it('has correct provider', () => {
    const client = new OpenAILLMClient();
    expect(client.provider).toBe('openai');
  });
});
