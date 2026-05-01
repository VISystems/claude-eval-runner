import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { parseEvalSpec } from '../../src/spec/parser.js';

describe('Integration: basic eval', () => {
  it.skipIf(!process.env.ANTHROPIC_API_KEY)('parses and validates example spec', async () => {
    const spec = await parseEvalSpec(join(import.meta.dirname, '../../examples/basic.eval.yaml'));
    expect(spec.name).toBe('Basic Math Evaluation');
    expect(spec.cases.length).toBeGreaterThan(0);
  });

  it('parses example spec structure without API key', async () => {
    const spec = await parseEvalSpec(join(import.meta.dirname, '../../examples/basic.eval.yaml'));
    expect(spec.evalSpecVersion).toBe('0.1');
    expect(spec.model.provider).toBe('anthropic');
  });
});
