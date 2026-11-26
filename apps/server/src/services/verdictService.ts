import type {BayesianInference, FlagsmithVerdict, MetricResult} from '@perfflags/experiment-contract';
import {z} from 'zod';

import type {FlagsmithMetric} from './flagsmithService.js';

const variantStatisticsSchema = z.object({n: z.number(), sum: z.number()});

const inferenceSchema = z.object({lift: z.number(), ci_low: z.number(), ci_high: z.number(), chance_to_win: z.number()});

const metricPayloadSchema = z.object({
  metric_id: z.number(),
  variants: z.record(z.string(), variantStatisticsSchema),
  inference: z.record(z.string(), inferenceSchema.nullable()).default({}),
});

const resultsEnvelopeSchema = z.object({
  results: z
    .object({
      as_of: z.string().nullable().optional(),
      is_final: z.boolean().default(false),
      payload: z.object({
        metrics: z.array(metricPayloadSchema),
        srm_p_value: z.number().nullable().optional(),
      }),
    })
    .nullable(),
});

export function buildVerdict(rawResults: unknown, metrics: FlagsmithMetric[]): FlagsmithVerdict | null {
  const parsedResults = resultsEnvelopeSchema.safeParse(rawResults);

  if (!parsedResults.success || parsedResults.data.results === null) {
    return null;
  }

  const {as_of: asOf, is_final: isFinal, payload} = parsedResults.data.results;
  const metricsById = new Map(metrics.map((metric) => [metric.id, metric]));

  const metricResults = payload.metrics.map((metricPayload): MetricResult => {
    const metricDefinition = metricsById.get(metricPayload.metric_id);

    return {
      metricId: metricPayload.metric_id,
      name: metricDefinition?.name ?? `Metric ${metricPayload.metric_id}`,
      event: metricDefinition?.definition.event ?? 'unknown',
      aggregation: metricDefinition?.aggregation ?? 'unknown',
      direction: metricDefinition?.direction ?? 'unknown',
      variants: Object.entries(metricPayload.variants).map(([variantKey, statistics]) => ({
        variantKey,
        sampleSize: statistics.n,
        mean: statistics.n > 0 ? statistics.sum / statistics.n : null,
        inference: toBayesianInference(metricPayload.inference[variantKey] ?? null),
      })),
    };
  });

  return {asOf: asOf ?? null, isFinal, sampleRatioMismatchPValue: payload.srm_p_value ?? null, metrics: metricResults};
}

function toBayesianInference(inference: z.infer<typeof inferenceSchema> | null): BayesianInference | null {
  if (inference === null) {
    return null;
  }

  return {lift: inference.lift, credibleIntervalLow: inference.ci_low, credibleIntervalHigh: inference.ci_high, chanceToWin: inference.chance_to_win};
}
