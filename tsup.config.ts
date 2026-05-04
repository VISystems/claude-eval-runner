import { defineConfig } from 'tsup';

const externalProviders = [
  '@anthropic-ai/sdk',
  'openai',
  '@google/generative-ai',
  '@aws-sdk/client-bedrock-runtime',
];

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm'],
    dts: true,
    clean: true,
    target: 'node22',
    sourcemap: true,
    external: externalProviders,
    outExtension: () => ({ js: '.mjs', dts: '.d.mts' }),
  },
  {
    entry: { 'client/index': 'src/client/index.ts' },
    format: ['esm'],
    dts: true,
    target: 'node22',
    sourcemap: true,
    external: externalProviders,
    outExtension: () => ({ js: '.mjs', dts: '.d.mts' }),
  },
  {
    entry: { cli: 'src/cli.ts' },
    format: ['esm'],
    target: 'node22',
    sourcemap: true,
    external: externalProviders,
    outExtension: () => ({ js: '.mjs' }),
  },
]);
