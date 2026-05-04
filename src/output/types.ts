import type { RunResult } from '../runner/types.js';

export interface OutputFormatter {
  format(result: RunResult): string;
}

export interface OutputSink {
  write(result: RunResult): Promise<void>;
}
