import {spawn} from 'node:child_process';

import {z} from 'zod';

import {environment} from '../config/environment.js';
import {upstreamFailure} from '../errors/httpError.js';

const featureSchema = z.object({
  id: z.number(),
  name: z.string(),
  variants: z.array(z.object({id: z.number(), key: z.string().nullable(), value: z.unknown()})).default([]),
});

const metricSchema = z.object({
  id: z.number(),
  name: z.string(),
  aggregation: z.string(),
  direction: z.string(),
  definition: z.object({event: z.string()}),
});

const metricListSchema = z.object({results: z.array(metricSchema)});

const experimentSchema = z.object({
  id: z.number(),
  status: z.string(),
  rollout_decision: z.string().nullable(),
  rollout_variant: z.number().nullable(),
});

export type FlagsmithFeature = z.infer<typeof featureSchema>;
export type FlagsmithMetric = z.infer<typeof metricSchema>;
export type FlagsmithExperiment = z.infer<typeof experimentSchema>;

export type MetricAggregation = 'occurrence' | 'count' | 'sum' | 'mean';
export type MetricDirection = 'up' | 'down';

export interface MetricDefinition {
  name: string;
  event: string;
  aggregation: MetricAggregation;
  direction: MetricDirection;
}

export interface ExperimentDefinition {
  featureId: number;
  name: string;
  hypothesis: string;
  metrics: {metricId: number; expectedDirection: 'increase' | 'decrease'}[];
  variantAllocations: {multivariateOptionId: number; percentageAllocation: number}[];
}

export type RolloutDecision = {decision: 'variant'; multivariateOptionId: number} | {decision: 'control'};

const environmentApiPath = `api/v1/environments/${environment.FLAGSMITH_ENVIRONMENT_KEY}`;

export async function createMultivariateFeature(flagName: string, description: string): Promise<void> {
  await runFlagsmithCli(['feature', 'create', flagName, '--value', 'control', '--enabled', '--description', description]);
}

export async function addFeatureVariant(flagName: string, variantKey: string, variantValue: string): Promise<void> {
  await runFlagsmithCli(['feature', 'variant', 'add', flagName, '--value', variantValue, '--key', variantKey, '--weight', '0']);
}

export async function getFeature(flagName: string): Promise<FlagsmithFeature> {
  return featureSchema.parse(JSON.parse(await runFlagsmithCli(['feature', 'get', flagName, '--json'])));
}

export async function listMetrics(): Promise<FlagsmithMetric[]> {
  return metricListSchema.parse(await callFlagsmithApi('GET', `${environmentApiPath}/experiment-metrics/`)).results;
}

export async function findOrCreateMetric(definition: MetricDefinition): Promise<number> {
  const existingMetrics = await listMetrics();
  const matchingMetric = existingMetrics.find((metric) => metric.definition.event === definition.event && metric.aggregation === definition.aggregation);

  if (matchingMetric) {
    return matchingMetric.id;
  }

  const createdMetric = metricSchema.parse(
    await callFlagsmithApi('POST', `${environmentApiPath}/experiment-metrics/`, {
      name: definition.name,
      aggregation: definition.aggregation,
      direction: definition.direction,
      definition: {version: 1, event: definition.event},
    }),
  );

  return createdMetric.id;
}

export async function createExperiment(definition: ExperimentDefinition): Promise<FlagsmithExperiment> {
  return experimentSchema.parse(
    await callFlagsmithApi('POST', `${environmentApiPath}/experiments/`, {
      feature: definition.featureId,
      name: definition.name,
      hypothesis: definition.hypothesis,
      metrics: definition.metrics.map((metric) => ({metric: metric.metricId, expected_direction: metric.expectedDirection})),
      experiment_rollout: {
        enabled: true,
        rollout_percentage: 100,
        feature_state_value: {type: 'string', value: 'control'},
        multivariate_feature_state_values: definition.variantAllocations.map((allocation) => ({
          multivariate_feature_option: allocation.multivariateOptionId,
          percentage_allocation: allocation.percentageAllocation,
        })),
      },
    }),
  );
}

export async function getExperiment(experimentId: number): Promise<FlagsmithExperiment> {
  return experimentSchema.parse(await callFlagsmithApi('GET', `${environmentApiPath}/experiments/${experimentId}/`));
}

export async function startExperiment(experimentId: number): Promise<FlagsmithExperiment> {
  await callFlagsmithApi('POST', `${environmentApiPath}/experiments/${experimentId}/start/`, {});

  return getExperiment(experimentId);
}

export async function refreshExperimentResults(experimentId: number): Promise<void> {
  await callFlagsmithApi('POST', `${environmentApiPath}/experiments/${experimentId}/results/refresh/`, {});
}

export async function getExperimentResults(experimentId: number): Promise<unknown> {
  return callFlagsmithApi('GET', `${environmentApiPath}/experiments/${experimentId}/results/`);
}

export async function completeExperiment(experimentId: number, rollout: RolloutDecision): Promise<FlagsmithExperiment> {
  const completionBody =
    rollout.decision === 'variant' ? {rollout_decision: 'variant', rollout_variant: rollout.multivariateOptionId} : {rollout_decision: 'control'};

  await callFlagsmithApi('POST', `${environmentApiPath}/experiments/${experimentId}/complete/`, completionBody);

  return getExperiment(experimentId);
}

export function experimentDashboardUrl(experimentId: number): string {
  return `${environment.FLAGSMITH_DASHBOARD_URL}/project/${environment.FLAGSMITH_PROJECT_ID}/environment/${environment.FLAGSMITH_ENVIRONMENT_KEY}/experiments/${experimentId}`;
}

async function callFlagsmithApi(method: 'GET' | 'POST', apiPath: string, body?: unknown): Promise<unknown> {
  const apiArguments = ['api', apiPath, '-X', method, ...(body === undefined ? [] : ['--input', '-'])];
  const output = await runFlagsmithCli(apiArguments, body === undefined ? undefined : JSON.stringify(body));

  return output.trim() === '' ? null : JSON.parse(output);
}

function runFlagsmithCli(cliArguments: string[], standardInput?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const cliProcess = spawn('flagsmith', [...cliArguments, '--no-input'], {cwd: environment.FLAGSMITH_PROJECT_DIRECTORY});
    let standardOutput = '';
    let standardError = '';

    cliProcess.stdout.on('data', (chunk: Buffer) => {
      standardOutput += chunk.toString();
    });
    cliProcess.stderr.on('data', (chunk: Buffer) => {
      standardError += chunk.toString();
    });
    cliProcess.on('error', (error) => reject(upstreamFailure('flagsmith', `Could not run the Flagsmith CLI: ${error.message}`)));
    cliProcess.on('close', (exitCode) => {
      if (exitCode === 0) {
        resolve(standardOutput);
        return;
      }

      reject(upstreamFailure('flagsmith', `flagsmith ${cliArguments.slice(0, 3).join(' ')} failed: ${(standardOutput + standardError).trim().slice(0, 800)}`));
    });

    cliProcess.stdin.end(standardInput ?? '');
  });
}
