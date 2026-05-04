import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SelfHostedLLMClient } from '../../../src/client/self-hosted.js';

const mockCreate = vi.fn();

vi.mock('openai', () => {
  return {
    default: class OpenAI {
      chat = { completions: { create: mockCreate } };
      constructor(public opts: any) {}
    },
  };
});

describe('SelfHostedLLMClient', () => {
  beforeEach(() => {
    mockCreate.mockReset();
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: 'Hello from vLLM' } }],
      usage: { prompt_tokens: 10, completion_tokens: 5 },
    });
  });

  it('returns content and tokens', async () => {
    const client = new SelfHostedLLMClient({ endpoint: 'http://localhost:8000/v1' });
    const result = await client.chat({
      model: 'llama-3-8b',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'test' }],
    });
    expect(result.content).toBe('Hello from vLLM');
    expect(result.tokens).toEqual({ input: 10, output: 5 });
  });

  it('handles missing usage gracefully', async () => {
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: 'no usage' } }],
      usage: null,
    });
    const client = new SelfHostedLLMClient({ endpoint: 'http://localhost:8000/v1' });
    const result = await client.chat({
      model: 'llama-3-8b',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'test' }],
    });
    expect(result.tokens).toEqual({ input: 0, output: 0 });
  });

  it('has correct provider', () => {
    const client = new SelfHostedLLMClient({ endpoint: 'http://localhost:8000/v1' });
    expect(client.provider).toBe('self-hosted');
  });
});
