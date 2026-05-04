import { describe, it, expect } from 'vitest';
import { createClient, ProviderNotFoundError } from '../../../src/client/factory.js';

describe('createClient', () => {
  it('creates an anthropic client', () => {
    const client = createClient('anthropic');
    expect(client.provider).toBe('anthropic');
  });

  it('creates lazy clients for other providers', () => {
    for (const provider of ['openai', 'google', 'bedrock', 'azure', 'self-hosted']) {
      const client = createClient(provider);
      expect(client.provider).toBe(provider);
    }
  });

  it('throws ProviderNotFoundError for unknown provider', () => {
    expect(() => createClient('unknown')).toThrow(ProviderNotFoundError);
    expect(() => createClient('unknown')).toThrow(/Unknown provider: "unknown"/);
  });
});
