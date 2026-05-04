import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { EvalSpecSchema } from './schema.js';
import type { EvalSpec } from './types.js';
import { SpecParseError } from '../util/errors.js';

export async function parseEvalSpec(filePath: string): Promise<EvalSpec> {
  let raw: string;
  try {
    raw = await readFile(filePath, 'utf-8');
  } catch {
    throw new SpecParseError(`Cannot read file: ${filePath}`, filePath);
  }

  const ext = extname(filePath).toLowerCase();
  let parsed: unknown;
  try {
    if (ext === '.yaml' || ext === '.yml') {
      parsed = parseYaml(raw);
    } else if (ext === '.json') {
      parsed = JSON.parse(raw);
    } else {
      throw new SpecParseError(
        `Unsupported file extension "${ext}". Use .yaml, .yml, or .json`,
        filePath,
      );
    }
  } catch (err) {
    if (err instanceof SpecParseError) throw err;
    throw new SpecParseError(
      `Failed to parse ${filePath}: ${(err as Error).message}`,
      filePath,
    );
  }

  const result = EvalSpecSchema.safeParse(parsed);
  if (!result.success) {
    throw new SpecParseError(
      `Invalid eval spec in ${filePath}:\n${result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n')}`,
      filePath,
      result.error,
    );
  }

  return normalizeSpec(result.data as EvalSpec);
}

function normalizeSpec(spec: EvalSpec): EvalSpec {
  if (spec.evalSpecVersion === '0.1') {
    return {
      ...spec,
      defaultGrading: {
        ...spec.defaultGrading,
        judgeProvider: spec.model.provider,
      },
    };
  }
  return spec;
}
