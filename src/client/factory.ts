import type { LLMClient, ClientConfig } from './types.js';
import { AnthropicLLMClient } from './anthropic.js';

export class ProviderNotFoundError extends Error {
  constructor(provider: string) {
    super(`Unknown provider: "${provider}". Supported: anthropic, openai, google, bedrock, azure, self-hosted`);
    this.name = 'ProviderNotFoundError';
  }
}

export function createClient(provider: string, config?: ClientConfig): LLMClient {
  switch (provider) {
    case 'anthropic':
      return new AnthropicLLMClient(config);
    case 'openai':
      return createLazyClient('openai', './openai.js', config);
    case 'google':
      return createLazyClient('google', './google.js', config);
    case 'bedrock':
      return createLazyClient('bedrock', './bedrock.js', config);
    case 'azure':
      return createLazyClient('azure', './azure.js', config);
    case 'self-hosted':
      return createLazyClient('self-hosted', './self-hosted.js', config);
    default:
      throw new ProviderNotFoundError(provider);
  }
}

function createLazyClient(provider: string, modulePath: string, config?: ClientConfig): LLMClient {
  let inner: LLMClient | undefined;
  let importPromise: Promise<LLMClient> | undefined;

  const ensureClient = async (): Promise<LLMClient> => {
    if (inner) return inner;
    if (!importPromise) {
      importPromise = import(modulePath).then((mod) => {
        inner = mod.createClient(config);
        return inner!;
      });
    }
    return importPromise;
  };

  return {
    provider,
    async chat(params) {
      const client = await ensureClient();
      return client.chat(params);
    },
  };
}
