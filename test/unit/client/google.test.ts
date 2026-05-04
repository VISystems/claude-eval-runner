import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GoogleLLMClient } from '../../../src/client/google.js';

const mockGenerateContent = vi.fn();

vi.mock('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: class {
      getGenerativeModel() {
        return { generateContent: mockGenerateContent };
      }
    },
  };
});

describe('GoogleLLMClient', () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => 'Hello from Gemini',
        usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 6 },
      },
    });
  });

  it('returns content and tokens', async () => {
    const client = new GoogleLLMClient({ apiKey: 'test-key' });
    const result = await client.chat({
      model: 'gemini-2.5-pro',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'test' }],
    });
    expect(result.content).toBe('Hello from Gemini');
    expect(result.tokens).toEqual({ input: 12, output: 6 });
  });

  it('maps assistant role to model', async () => {
    const client = new GoogleLLMClient({ apiKey: 'test-key' });
    await client.chat({
      model: 'gemini-2.5-pro',
      maxTokens: 100,
      messages: [
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'hello' },
        { role: 'user', content: 'bye' },
      ],
    });
    const call = mockGenerateContent.mock.calls[0][0];
    expect(call.contents[1].role).toBe('model');
  });

  it('has correct provider', () => {
    const client = new GoogleLLMClient({ apiKey: 'test-key' });
    expect(client.provider).toBe('google');
  });
});
