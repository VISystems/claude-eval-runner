import { z } from 'zod';

export const GradingConfigSchema = z.object({
  mode: z.enum(['exact-match', 'llm-as-judge']),
  ignoreCase: z.boolean().optional(),
  trimWhitespace: z.boolean().optional(),
  rubric: z.string().optional(),
  judgeModel: z.string().optional(),
});

export const EvalCaseSchema = z.object({
  id: z.string().min(1),
  name: z.string().optional(),
  input: z.string().min(1),
  expected: z.string().optional(),
  grading: GradingConfigSchema.optional(),
});

export const ModelConfigSchema = z.object({
  provider: z.string().min(1),
  model: z.string().min(1),
  maxTokens: z.number().int().positive(),
  systemPrompt: z.string().optional(),
  temperature: z.number().min(0).max(1).optional(),
});

export const AnthropicExtensionsSchema = z.object({
  promptCaching: z.boolean().optional(),
  extendedThinking: z
    .object({
      enabled: z.boolean(),
      budgetTokens: z.number().int().positive().optional(),
    })
    .optional(),
});

export const EvalSpecSchema = z
  .object({
    evalSpecVersion: z.literal('0.1'),
    name: z.string().min(1),
    description: z.string().optional(),
    model: ModelConfigSchema,
    defaultGrading: GradingConfigSchema,
    cases: z.array(EvalCaseSchema).min(1),
    extensions: z
      .object({
        anthropic: AnthropicExtensionsSchema.optional(),
      })
      .optional(),
  })
  .superRefine((spec, ctx) => {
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
