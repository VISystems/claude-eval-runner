# @visystems/claude-eval-runner

A lightweight CLI tool for running eval specs against the Claude API. Define test cases in YAML, run them against Claude, and get results in human-readable, JSON, or JUnit XML format.

## Installation

```bash
npm install -g @visystems/claude-eval-runner
```

Or run directly:

```bash
npx @visystems/claude-eval-runner ./my-eval.eval.yaml
```

## Quick Start

1. Set your Anthropic API key:

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

2. Create an eval spec (`my-eval.eval.yaml`):

```yaml
evalSpecVersion: "0.1"
name: "My First Eval"
model:
  provider: anthropic
  model: claude-sonnet-4-20250514
  maxTokens: 100
  systemPrompt: "You are a calculator. Respond with only the number."
  temperature: 0
defaultGrading:
  mode: exact-match
  trimWhitespace: true
cases:
  - id: addition
    input: "What is 2 + 3?"
    expected: "5"
```

3. Run it:

```bash
claude-eval-runner my-eval.eval.yaml
```

## Eval-Spec Format

The eval-spec schema is provider-neutral at its core with optional Anthropic extensions.

### Grading Modes

**exact-match** — String comparison between model output and expected value.

- `trimWhitespace` (default: true) — Trim whitespace before comparing.
- `ignoreCase` (default: false) — Case-insensitive comparison.

**llm-as-judge** — A second Claude call evaluates the response against a rubric.

- `rubric` (required) — The evaluation criteria prompt.
- `judgeModel` (optional) — Override the judge model (defaults to the same model).

### Anthropic Extensions

Optional provider-specific features under `extensions.anthropic`:

- `promptCaching` — Enable prompt caching for the system prompt.
- `extendedThinking` — Enable extended thinking with a token budget.

## Output Formats

- **Human-readable** (default) — Colored terminal output with pass/fail indicators.
- **JSON** (`--json`) — Machine-readable JSON output.
- **JUnit XML** (`--junit`) — CI-compatible test report format.

## CLI Reference

```
Usage: claude-eval-runner <spec-file> [options]

Arguments:
  spec-file     Path to eval spec file (.yaml, .yml, or .json)

Options:
  --json        Output results as JSON
  --junit       Output results as JUnit XML
  --verbose     Show detailed output per case
  --version     Show version
  --help        Show help
```

### Exit Codes

- `0` — All cases passed
- `1` — One or more cases failed or errored
- `2` — Configuration error (invalid spec, missing API key, file not found)

## Programmatic API

```typescript
import { parseEvalSpec, runEval, createAnthropicClient } from '@visystems/claude-eval-runner';

const spec = await parseEvalSpec('./my-eval.eval.yaml');
const client = createAnthropicClient();
const result = await runEval(spec, client, { verbose: false });

console.log(`${result.passed}/${result.totalCases} passed`);
```

## License

Apache 2.0 — see [LICENSE](./LICENSE).
