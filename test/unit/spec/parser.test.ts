import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { parseEvalSpec } from '../../../src/spec/parser.js';
import { SpecParseError } from '../../../src/util/errors.js';

const fixturesDir = join(import.meta.dirname, '../../fixtures');

describe('parseEvalSpec', () => {
  it('parses a valid basic YAML spec', async () => {
    const spec = await parseEvalSpec(join(fixturesDir, 'valid-basic.eval.yaml'));
    expect(spec.name).toBe('Basic Test');
    expect(spec.cases).toHaveLength(2);
    expect(spec.model.provider).toBe('anthropic');
    expect(spec.defaultGrading.mode).toBe('exact-match');
  });

  it('parses a valid llm-judge spec', async () => {
    const spec = await parseEvalSpec(join(fixturesDir, 'valid-llm-judge.eval.yaml'));
    expect(spec.defaultGrading.mode).toBe('llm-as-judge');
    expect(spec.defaultGrading.rubric).toBeDefined();
  });

  it('parses a spec with anthropic extensions', async () => {
    const spec = await parseEvalSpec(join(fixturesDir, 'valid-anthropic-ext.eval.yaml'));
    expect(spec.extensions?.anthropic?.promptCaching).toBe(true);
    expect(spec.extensions?.anthropic?.extendedThinking?.enabled).toBe(true);
  });

  it('throws SpecParseError for missing cases', async () => {
    await expect(
      parseEvalSpec(join(fixturesDir, 'invalid-missing-cases.eval.yaml')),
    ).rejects.toThrow(SpecParseError);
  });

  it('throws SpecParseError for llm-as-judge without rubric', async () => {
    await expect(
      parseEvalSpec(join(fixturesDir, 'invalid-bad-grading.eval.yaml')),
    ).rejects.toThrow(SpecParseError);
  });

  it('throws SpecParseError for nonexistent file', async () => {
    await expect(parseEvalSpec('/nonexistent/file.yaml')).rejects.toThrow(SpecParseError);
  });

  it('throws SpecParseError for unsupported extension', async () => {
    await expect(parseEvalSpec('test.txt')).rejects.toThrow(SpecParseError);
  });
});
