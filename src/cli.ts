import { defineCommand, runMain } from 'citty';
import { parseEvalSpec } from './spec/parser.js';
import { createClient } from './client/factory.js';
import { runEval } from './runner/runner.js';
import { HumanFormatter } from './output/human.js';
import { JsonFormatter } from './output/json.js';
import { JunitFormatter } from './output/junit.js';
import type { OutputFormatter } from './output/types.js';

const main = defineCommand({
  meta: {
    name: 'eval-runner',
    version: '0.2.0',
    description: 'Run AI model eval specs from the command line',
  },
  args: {
    specFile: {
      type: 'positional',
      description: 'Path to eval-spec file (.yaml, .yml, or .json)',
      required: true,
    },
    json: {
      type: 'boolean',
      description: 'Output results as JSON',
      default: false,
    },
    junit: {
      type: 'boolean',
      description: 'Output results as JUnit XML',
      default: false,
    },
    verbose: {
      type: 'boolean',
      description: 'Show detailed output per case',
      default: false,
    },
  },
  async run({ args }) {
    try {
      const spec = await parseEvalSpec(args.specFile);
      const client = createClient(spec.model.provider);

      let formatter: OutputFormatter;
      if (args.json) {
        formatter = new JsonFormatter();
      } else if (args.junit) {
        formatter = new JunitFormatter();
      } else {
        formatter = new HumanFormatter();
      }

      const result = await runEval(spec, client, {
        verbose: args.verbose,
        onCaseStart: args.verbose
          ? (_id, i, total) => process.stderr.write(`  [${i + 1}/${total}] running...\n`)
          : undefined,
      });

      process.stdout.write(formatter.format(result) + '\n');
      process.exit(result.failed > 0 || result.errored > 0 ? 1 : 0);
    } catch (err) {
      process.stderr.write(`Error: ${(err as Error).message}\n`);
      process.exit(2);
    }
  },
});

runMain(main);
