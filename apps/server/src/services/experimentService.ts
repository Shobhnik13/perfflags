import {controlVariantKey, shopEventNames, type ExperimentResults} from '@perfflags/experiment-contract';

import type {Plan} from '../domain/plan.js';
import {badRequest, invalidState} from '../errors/httpError.js';
import {insertApproval} from '../models/approvalModel.js';
import {updatePlan} from '../models/planModel.js';
import {summarizeVisitsByVariant} from '../models/trafficRunModel.js';
import {
  addFeatureVariant,
  completeExperiment,
  createExperiment,
  createMultivariateFeature,
  experimentDashboardUrl,
  findOrCreateMetric,
  getExperiment,
  getExperimentResults,
  getFeature,
  listMetrics,
  refreshExperimentResults,
  startExperiment,
} from './flagsmithService.js';
import {getPlan, requirePlanStatus} from './planService.js';
import {buildVerdict} from './verdictService.js';

export async function approveAndProvisionPlan(planId: string, approvedBy: string): Promise<Plan> {
  const plan = await getPlan(planId);
  requirePlanStatus(plan, 'proposed');

  await insertApproval(planId, 'approve_plan', approvedBy);
  await updatePlan(planId, {status: 'approved'});

  await createMultivariateFeature(plan.flagName, `PerfFlags hero image experiment: ${plan.hypothesis}`);

  for (const variant of plan.variants) {
    await addFeatureVariant(plan.flagName, variant.key, variant.value);
  }

  const feature = await getFeature(plan.flagName);
  const [largestContentfulPaintMetricId, addToCartMetricId] = await Promise.all([
    findOrCreateMetric({name: 'Largest Contentful Paint (ms)', event: shopEventNames.largestContentfulPaint, aggregation: 'mean', direction: 'down'}),
    findOrCreateMetric({name: 'Added to cart', event: shopEventNames.addToCart, aggregation: 'occurrence', direction: 'up'}),
  ]);

  const experiment = await createExperiment({
    featureId: feature.id,
    name: `Hero image speed (${plan.flagName})`,
    hypothesis: plan.hypothesis,
    metrics: [
      {metricId: largestContentfulPaintMetricId, expectedDirection: 'decrease'},
      {metricId: addToCartMetricId, expectedDirection: 'increase'},
    ],
    variantAllocations: plan.variants.map((variant) => ({
      multivariateOptionId: requireVariantOptionId(feature.variants, variant.key),
      percentageAllocation: variant.percentageAllocation,
    })),
  });

  return updatePlan(planId, {status: 'provisioned', flagsmithFeatureId: feature.id, flagsmithExperimentId: experiment.id});
}

export async function approveAndStartExperiment(planId: string, approvedBy: string): Promise<Plan> {
  const plan = await getPlan(planId);
  requirePlanStatus(plan, 'provisioned');

  await insertApproval(planId, 'start_experiment', approvedBy);
  await startExperiment(requireExperimentId(plan));

  return updatePlan(planId, {status: 'running'});
}

export async function refreshResults(planId: string): Promise<ExperimentResults> {
  const plan = await getPlan(planId);
  await refreshExperimentResults(requireExperimentId(plan));

  return getResults(planId);
}

export async function getResults(planId: string): Promise<ExperimentResults> {
  const plan = await getPlan(planId);
  const experimentId = requireExperimentId(plan);
  const measuredVisits = await summarizeVisitsByVariant(planId);

  try {
    const [experiment, flagsmithResults, metrics] = await Promise.all([getExperiment(experimentId), getExperimentResults(experimentId), listMetrics()]);

    return {
      experiment,
      experimentUrl: experimentDashboardUrl(experimentId),
      verdict: buildVerdict(flagsmithResults, metrics),
      flagsmithResults,
      flagsmithError: null,
      measuredVisits,
    };
  } catch (error) {
    console.error(`Reading Flagsmith results for experiment ${experimentId} failed`, error);

    return {
      experiment: null,
      experimentUrl: experimentDashboardUrl(experimentId),
      verdict: null,
      flagsmithResults: null,
      flagsmithError: error instanceof Error ? error.message : 'Flagsmith did not answer',
      measuredVisits,
    };
  }
}

export async function approveAndShipWinner(planId: string, approvedBy: string, winningVariantKey: string): Promise<Plan> {
  const plan = await getPlan(planId);
  requirePlanStatus(plan, 'running');

  const isControl = winningVariantKey === controlVariantKey;

  if (!isControl && !plan.variants.some((variant) => variant.key === winningVariantKey)) {
    throw badRequest(`${winningVariantKey} is not a variant of this plan`);
  }

  await insertApproval(planId, 'ship_winner', approvedBy);

  if (isControl) {
    await completeExperiment(requireExperimentId(plan), {decision: 'control'});
  } else {
    const feature = await getFeature(plan.flagName);
    await completeExperiment(requireExperimentId(plan), {
      decision: 'variant',
      multivariateOptionId: requireVariantOptionId(feature.variants, winningVariantKey),
    });
  }

  return updatePlan(planId, {status: 'shipped', winningVariantKey});
}

function requireExperimentId(plan: Plan): number {
  if (plan.flagsmithExperimentId === null) {
    throw invalidState('This plan has no Flagsmith experiment yet');
  }

  return plan.flagsmithExperimentId;
}

function requireVariantOptionId(featureVariants: {id: number; key: string | null}[], variantKey: string): number {
  const matchingVariant = featureVariants.find((featureVariant) => featureVariant.key === variantKey);

  if (!matchingVariant) {
    throw invalidState(`Flagsmith has no variant with key ${variantKey}`);
  }

  return matchingVariant.id;
}
