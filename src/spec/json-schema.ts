import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { EvalSpecSchema } from './schema.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, '../../schemas/eval-spec.v0.1.json');
mkdirSync(dirname(outPath), { recursive: true });

const jsonSchema = zodToJsonSchema(EvalSpecSchema, {
  name: 'EvalSpec',
  $refStrategy: 'none',
});

writeFileSync(outPath, JSON.stringify(jsonSchema, null, 2) + '\n');
console.log(`Generated JSON Schema at ${outPath}`);
