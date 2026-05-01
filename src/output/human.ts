import type { OutputFormatter } from './types.js';
import type { RunResult } from '../runner/types.js';

const isTTY = process.stdout.isTTY ?? false;

const green = (s: string) => (isTTY ? `\x1b[32m${s}\x1b[0m` : s);
const red = (s: string) => (isTTY ? `\x1b[31m${s}\x1b[0m` : s);
const dim = (s: string) => (isTTY ? `\x1b[2m${s}\x1b[0m` : s);
const bold = (s: string) => (isTTY ? `\x1b[1m${s}\x1b[0m` : s);

export class HumanFormatter implements OutputFormatter {
  format(result: RunResult): string {
    const lines: string[] = [];
    const divider = '─'.repeat(60);

    lines.push(bold(`claude-eval-runner v0.1.0`));
    lines.push(`Suite: ${result.specName}`);
    lines.push(`Model: ${result.model} (${result.provider})`);
    lines.push(dim(divider));

    for (let i = 0; i < result.cases.length; i++) {
      const c = result.cases[i]!;
      const label = c.caseName ?? c.caseId;
      const idx = `[${i + 1}/${result.totalCases}]`;

      if (c.error) {
        lines.push(`  ${idx} ${label} ${red('ERROR')} ${dim(`(${formatMs(c.durationMs)})`)}`);
        lines.push(`        ${dim(c.error)}`);
      } else if (c.grade.pass) {
        lines.push(`  ${idx} ${label} ${green('PASS')} ${dim(`(${formatMs(c.durationMs)})`)}`);
      } else {
        lines.push(`  ${idx} ${label} ${red('FAIL')} ${dim(`(${formatMs(c.durationMs)})`)}`);
        if (c.expected !== undefined) {
          lines.push(`        Expected: "${c.expected}"`);
          lines.push(`        Actual:   "${c.actual}"`);
        }
        lines.push(`        ${dim(c.grade.reason)}`);
      }
    }

    lines.push(dim(divider));

    const parts: string[] = [];
    if (result.passed > 0) parts.push(green(`${result.passed} passed`));
    if (result.failed > 0) parts.push(red(`${result.failed} failed`));
    if (result.errored > 0) parts.push(red(`${result.errored} errors`));
    lines.push(`Results: ${parts.join(', ')} ${dim(`(${formatMs(result.durationMs)})`)}`);
    lines.push(
      `Tokens: ${result.totalTokens.input.toLocaleString()} input, ${result.totalTokens.output.toLocaleString()} output`,
    );

    return lines.join('\n');
  }
}

function formatMs(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;
}
