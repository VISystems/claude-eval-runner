import { describe, it, expect } from 'vitest';
import { EvalSpecSchema } from '../../../src/spec/schema.js';

const validBase = {
  evalSpecVersion: '0.1' as const,
  name: 'Test',
  model: { provider: 'anthropic', model: 'claude-sonnet-4-20250514', maxTokens: 100 },
};

describe('EvalSpecSchema', () => {
  it('accepts a valid exact-match spec', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'exact-match' },
      cases: [{ id: 'c1', input: 'hello', expected: 'world' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a valid llm-as-judge spec', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'llm-as-judge', rubric: 'Grade it.' },
      cases: [{ id: 'c1', input: 'hello' }],
    });
    expect(result.success).toBe(true);
  });

  it('rejects wrong evalSpecVersion', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      evalSpecVersion: '1.0',
      defaultGrading: { mode: 'exact-match' },
      cases: [{ id: 'c1', input: 'hello', expected: 'world' }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing cases', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'exact-match' },
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty cases array', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'exact-match' },
      cases: [],
    });
    expect(result.success).toBe(false);
  });

  it('rejects exact-match case without expected', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'exact-match' },
      cases: [{ id: 'c1', input: 'hello' }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const msgs = result.error.issues.map((i) => i.message);
      expect(msgs.some((m) => m.includes('expected'))).toBe(true);
    }
  });

  it('rejects llm-as-judge without rubric', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'llm-as-judge' },
      cases: [{ id: 'c1', input: 'hello' }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const msgs = result.error.issues.map((i) => i.message);
      expect(msgs.some((m) => m.includes('rubric'))).toBe(true);
    }
  });

  it('accepts llm-as-judge case inheriting rubric from defaultGrading', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'llm-as-judge', rubric: 'Judge it.' },
      cases: [{ id: 'c1', input: 'hello' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts anthropic extensions', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'exact-match' },
      cases: [{ id: 'c1', input: 'hi', expected: 'hello' }],
      extensions: {
        anthropic: {
          promptCaching: true,
          extendedThinking: { enabled: true, budgetTokens: 5000 },
        },
      },
    });
    expect(result.success).toBe(true);
  });

  it('accepts per-case grading override', () => {
    const result = EvalSpecSchema.safeParse({
      ...validBase,
      defaultGrading: { mode: 'exact-match' },
      cases: [
        { id: 'c1', input: 'hi', expected: 'hello' },
        { id: 'c2', input: 'test', grading: { mode: 'llm-as-judge', rubric: 'Check it.' } },
      ],
    });
    expect(result.success).toBe(true);
  });
});
