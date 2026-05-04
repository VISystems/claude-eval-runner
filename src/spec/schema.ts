import { z } from 'zod';

const ProviderEnum = z.enum([
  'anthropic', 'openai', 'google', 'bedrock', 'azure', 'self-hosted',
]);

const GradingModeV01 = z.enum(['exact-match', 'llm-as-judge']);
const GradingModeV02 = z.enum(['exact-match', 'llm-as-judge', 'semantic-similarity']);

const GradingConfigSchemaV01 = z.object({
  mode: GradingModeV01,
  ignoreCase: z.boolean().optional(),
  trimWhitespace: z.boolean().optional(),
  rubric: z.string().optional(),
  judgeModel: z.string().optional(),
});

const GradingConfigSchemaV02 = z.object({
  mode: GradingModeV02,
  ignoreCase: z.boolean().optional(),
  trimWhitespace: z.boolean().optional(),
  rubric: z.string().optional(),
  judgeModel: z.string().optional(),
  judgeProvider: z.string().optional(),
});

const EvalCaseSchemaV01 = z.object({
  id: z.string().min(1),
  name: z.string().optional(),
  input: z.string().min(1),
  expected: z.string().optional(),
  grading: GradingConfigSchemaV01.optional(),
});

const EvalCaseSchemaV02 = z.object({
  id: z.string().min(1),
  name: z.string().optional(),
  input: z.string().min(1),
  expected: z.string().optional(),
  grading: GradingConfigSchemaV02.optional(),
});

const ModelConfigSchemaV01 = z.object({
  provider: z.string().min(1),
  model: z.string().min(1),
  maxTokens: z.number().int().positive(),
  systemPrompt: z.string().optional(),
  temperature: z.number().min(0).max(1).optional(),
});

const ModelConfigSchemaV02 = z.object({
  provider: ProviderEnum,
  model: z.string().min(1),
  maxTokens: z.number().int().positive(),
  systemPrompt: z.string().optional(),
  temperature: z.number().min(0).max(1).optional(),
  endpoint: z.string().optional(),
});

const AnthropicExtensionsSchema = z.object({
  promptCaching: z.boolean().optional(),
  extendedThinking: z
    .object({
      enabled: z.boolean(),
      budgetTokens: z.number().int().positive().optional(),
    })
    .optional(),
});

const ProviderExtensionsSchema = z.object({
  anthropic: AnthropicExtensionsSchema.optional(),
  openai: z.object({
    structuredOutputs: z.boolean().optional(),
    reasoningEffort: z.enum(['low', 'medium', 'high']).optional(),
  }).optional(),
  google: z.object({
    grounding: z.boolean().optional(),
    codeExecution: z.boolean().optional(),
  }).optional(),
  bedrock: z.object({
    guardrailId: z.string().optional(),
    guardrailVersion: z.string().optional(),
  }).optional(),
  azure: z.object({
    contentFilterLevel: z.string().optional(),
  }).optional(),
}).optional();

const CloudConfigSchema = z.object({
  orgId: z.string().optional(),
  projectId: z.string().optional(),
}).optional();

function addGradingRefinement(schema: z.ZodType, gradingSchema: z.ZodType) {
  return schema.superRefine((spec: any, ctx) => {
    for (let i = 0; i < spec.cases.length; i++) {
      const c = spec.cases[i]!;
      const grading = c.grading ?? spec.defaultGrading;
      if (grading.mode === 'exact-match' && !c.expected) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cases', i, 'expected'],
          message: `Case "${c.id}" uses exact-match grading but has no "expected" field`,
        });
      }
      if (grading.mode === 'llm-as-judge' && !grading.rubric) {
        const defaultHasRubric = spec.defaultGrading.rubric;
        if (!c.grading && defaultHasRubric) continue;
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cases', i, 'grading', 'rubric'],
          message: `Case "${c.id}" uses llm-as-judge grading but has no "rubric" field`,
        });
      }
      if (grading.mode === 'semantic-similarity' && !c.expected) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cases', i, 'expected'],
          message: `Case "${c.id}" uses semantic-similarity grading but has no "expected" field`,
        });
      }
    }
  });
}

const EvalSpecSchemaV01Raw = z.object({
  evalSpecVersion: z.literal('0.1'),
  name: z.string().min(1),
  description: z.string().optional(),
  model: ModelConfigSchemaV01,
  defaultGrading: GradingConfigSchemaV01,
  cases: z.array(EvalCaseSchemaV01).min(1),
  extensions: z.object({
    anthropic: AnthropicExtensionsSchema.optional(),
  }).optional(),
});

const EvalSpecSchemaV02Raw = z.object({
  evalSpecVersion: z.literal('0.2'),
  name: z.string().min(1),
  description: z.string().optional(),
  model: ModelConfigSchemaV02,
  defaultGrading: GradingConfigSchemaV02,
  cases: z.array(EvalCaseSchemaV02).min(1),
  extensions: ProviderExtensionsSchema,
  cloud: CloudConfigSchema,
});

export const EvalSpecSchemaV01 = addGradingRefinement(EvalSpecSchemaV01Raw, GradingConfigSchemaV01);
export const EvalSpecSchemaV02 = addGradingRefinement(EvalSpecSchemaV02Raw, GradingConfigSchemaV02);

export const EvalSpecSchema = z.union([EvalSpecSchemaV02Raw, EvalSpecSchemaV01Raw]).superRefine((spec, ctx) => {
  for (let i = 0; i < spec.cases.length; i++) {
    const c = spec.cases[i]!;
    const grading = c.grading ?? spec.defaultGrading;
    if (grading.mode === 'exact-match' && !c.expected) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cases', i, 'expected'],
        message: `Case "${c.id}" uses exact-match grading but has no "expected" field`,
      });
    }
    if (grading.mode === 'llm-as-judge' && !grading.rubric) {
      const defaultHasRubric = spec.defaultGrading.rubric;
      if (!c.grading && defaultHasRubric) continue;
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cases', i, 'grading', 'rubric'],
        message: `Case "${c.id}" uses llm-as-judge grading but has no "rubric" field`,
      });
    }
  }
});
