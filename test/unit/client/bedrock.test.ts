import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BedrockLLMClient } from '../../../src/client/bedrock.js';

const mockSend = vi.fn();

vi.mock('@aws-sdk/client-bedrock-runtime', () => {
  return {
    BedrockRuntimeClient: class {
      send = mockSend;
    },
    ConverseCommand: class {
      constructor(public input: any) {}
    },
  };
});

describe('BedrockLLMClient', () => {
  beforeEach(() => {
    mockSend.mockReset();
    mockSend.mockResolvedValue({
      output: {
        message: {
          content: [{ text: 'Hello from Bedrock' }],
        },
      },
      usage: { inputTokens: 20, outputTokens: 10 },
    });
  });

  it('returns content and tokens', async () => {
    const client = new BedrockLLMClient({ region: 'us-east-1' });
    const result = await client.chat({
      model: 'anthropic.claude-3-5-sonnet-20240620-v1:0',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'test' }],
    });
    expect(result.content).toBe('Hello from Bedrock');
    expect(result.tokens).toEqual({ input: 20, output: 10 });
  });

  it('passes system prompt', async () => {
    const client = new BedrockLLMClient({ region: 'us-east-1' });
    await client.chat({
      model: 'anthropic.claude-3-5-sonnet-20240620-v1:0',
      maxTokens: 100,
      systemPrompt: 'Be helpful',
      messages: [{ role: 'user', content: 'test' }],
    });
    const command = mockSend.mock.calls[0][0];
    expect(command.input.system).toEqual([{ text: 'Be helpful' }]);
  });

  it('passes guardrail config from extensions', async () => {
    const client = new BedrockLLMClient({ region: 'us-east-1' });
    await client.chat({
      model: 'anthropic.claude-3-5-sonnet-20240620-v1:0',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'test' }],
      extensions: { bedrock: { guardrailId: 'gr-123', guardrailVersion: '1' } },
    });
    const command = mockSend.mock.calls[0][0];
    expect(command.input.guardrailConfig).toEqual({
      guardrailIdentifier: 'gr-123',
      guardrailVersion: '1',
    });
  });

  it('has correct provider', () => {
    const client = new BedrockLLMClient();
    expect(client.provider).toBe('bedrock');
  });
});
