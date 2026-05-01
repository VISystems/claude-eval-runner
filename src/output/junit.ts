import type { OutputFormatter } from './types.js';
import type { RunResult } from '../runner/types.js';

export class JunitFormatter implements OutputFormatter {
  format(result: RunResult): string {
    const lines: string[] = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push(
      `<testsuite name="${esc(result.specName)}" tests="${result.totalCases}" failures="${result.failed}" errors="${result.errored}" time="${(result.durationMs / 1000).toFixed(3)}">`,
    );

    for (const c of result.cases) {
      const name = c.caseName ?? c.caseId;
      lines.push(
        `  <testcase name="${esc(name)}" classname="${esc(result.specName)}" time="${(c.durationMs / 1000).toFixed(3)}">`,
      );

      if (c.error) {
        lines.push(`    <error message="${esc(c.error)}">${esc(c.error)}</error>`);
      } else if (!c.grade.pass) {
        const msg = c.expected !== undefined
          ? `Expected "${c.expected}", got "${c.actual}"`
          : c.grade.reason;
        lines.push(`    <failure message="${esc(msg)}">${esc(c.grade.reason)}</failure>`);
      }

      lines.push('  </testcase>');
    }

    lines.push('</testsuite>');
    return lines.join('\n');
  }
}

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
