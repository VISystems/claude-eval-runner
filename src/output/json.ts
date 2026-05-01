import type { OutputFormatter } from './types.js';
import type { RunResult } from '../runner/types.js';

export class JsonFormatter implements OutputFormatter {
  format(result: RunResult): string {
    return JSON.stringify(result, null, 2);
  }
}
