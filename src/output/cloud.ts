import type { RunResult } from '../runner/types.js';
import type { OutputSink } from './types.js';

export interface CloudSinkConfig {
  orgId: string;
  projectId?: string;
  apiUrl?: string;
  apiToken?: string;
}

const DEFAULT_API_URL = 'https://api.visystems.com';

export class CloudSink implements OutputSink {
  private readonly orgId: string;
  private readonly projectId?: string;
  private readonly apiUrl: string;
  private readonly apiToken: string;

  constructor(config: CloudSinkConfig) {
    this.orgId = config.orgId;
    this.projectId = config.projectId;
    this.apiUrl = config.apiUrl ?? process.env.EVAL_CLOUD_API_URL ?? DEFAULT_API_URL;
    this.apiToken = config.apiToken ?? process.env.EVAL_CLOUD_API_TOKEN ?? '';
  }

  async write(result: RunResult): Promise<void> {
    if (!this.apiToken) {
      process.stderr.write(
        'Warning: EVAL_CLOUD_API_TOKEN not set. Results not uploaded to Eval Cloud.\n',
      );
      return;
    }

    const payload = {
      orgId: this.orgId,
      projectId: this.projectId,
      result,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch(`${this.apiUrl}/api/v1/eval-runs/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        process.stderr.write(
          `Warning: Eval Cloud upload failed (${response.status}). Results saved locally.\n`,
        );
      }
    } catch (err) {
      process.stderr.write(
        `Warning: Eval Cloud upload failed: ${(err as Error).message}. Results saved locally.\n`,
      );
    }
  }
}
