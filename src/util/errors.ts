import type { ZodError } from 'zod';

export class EvalRunnerError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'EvalRunnerError';
  }
}

export class SpecParseError extends EvalRunnerError {
  constructor(
    message: string,
    public readonly filePath: string,
    public readonly validationErrors?: ZodError,
  ) {
    super(message, 'SPEC_PARSE_ERROR');
    this.name = 'SpecParseError';
  }
}

export class ApiKeyMissingError extends EvalRunnerError {
  constructor() {
    super(
      'ANTHROPIC_API_KEY environment variable is not set.\nGet your API key at https://console.anthropic.com/',
      'API_KEY_MISSING',
    );
    this.name = 'ApiKeyMissingError';
  }
}

export class ApiCallError extends EvalRunnerError {
  constructor(
    message: string,
    public readonly caseId: string,
    public override readonly cause?: Error,
  ) {
    super(message, 'API_CALL_ERROR');
    this.name = 'ApiCallError';
  }
}
