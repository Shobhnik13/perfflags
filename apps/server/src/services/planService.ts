import {randomBytes} from 'node:crypto';

import {controlStrategy, isSameStrategy, toVariantValue, type HeroStrategy} from '@perfflags/experiment-contract';

import type {Finding, FindingKind} from '../domain/finding.js';
import type {Plan, PlanDetails, PlanStatus, PlanVariant} from '../domain/plan.js';
import {badRequest, invalidState, notFound, upstreamFailure} from '../errors/httpError.js';
import {insertApproval, listApprovalsByPlanId} from '../models/approvalModel.js';
import {findPlanById, insertPlan, listPlansByScanId, updatePlan} from '../models/planModel.js';
import {listTrafficRunsByPlanId} from '../models/trafficRunModel.js';
import {proposeExperiment, type ProposedVariant} from './planningAgentService.js';
import {getScan} from './scanService.js';

const maximumVariantCount = 2;
const heroFlagPrefix = 'hero_image';

export async function createPlanForScan(scanId: string): Promise<Plan> {
  const scan = await getScan(scanId);

  if (scan.findings.length === 0) {
    throw badRequest('This scan found nothing a hero image experiment could fix');
  }

  const proposal = await proposeExperiment(scan.findings);
  const variants = buildPlanVariants(proposal.variants, scan.findings);

  if (variants.length === 0) {
    throw upstreamFailure('planning_agent', 'The agent proposed no variant that the findings justify');
  }

  return insertPlan({
    scanId,
    flagName: `${heroFlagPrefix}_${randomBytes(3).toString('hex')}`,
    hypothesis: proposal.hypothesis,
    rationale: proposal.rationale,
    variants,
  });
}

export function getPlansForScan(scanId: string): Promise<Plan[]> {
  return listPlansByScanId(scanId);
}

export async function getPlan(planId: string): Promise<Plan> {
  const plan = await findPlanById(planId);

  if (!plan) {
    throw notFound('plan');
  }

  return plan;
}

export async function getPlanDetails(planId: string): Promise<PlanDetails> {
  const plan = await getPlan(planId);
  const [approvals, trafficRuns] = await Promise.all([listApprovalsByPlanId(planId), listTrafficRunsByPlanId(planId)]);

  return {plan, approvals, trafficRuns};
}

export async function rejectPlan(planId: string, rejectedBy: string): Promise<Plan> {
  const plan = await getPlan(planId);
  requirePlanStatus(plan, 'proposed');

  await insertApproval(planId, 'reject_plan', rejectedBy);

  return updatePlan(planId, {status: 'rejected'});
}

export function requirePlanStatus(plan: Plan, expectedStatus: PlanStatus): void {
  if (plan.status !== expectedStatus) {
    throw invalidState(`Plan is ${plan.status}, but this step needs it to be ${expectedStatus}`);
  }
}

function buildPlanVariants(proposedVariants: ProposedVariant[], findings: Finding[]): PlanVariant[] {
  const foundKinds = new Set<FindingKind>(findings.map((finding) => finding.kind));
  const acceptedStrategies: HeroStrategy[] = [];

  for (const proposedVariant of proposedVariants) {
    const strategy: HeroStrategy = {format: proposedVariant.format, loading: proposedVariant.loading, preload: proposedVariant.preload};
    const isJustified = isStrategyJustified(strategy, foundKinds);
    const isDuplicate = [controlStrategy, ...acceptedStrategies].some((existingStrategy) => isSameStrategy(existingStrategy, strategy));

    if (isJustified && !isDuplicate && acceptedStrategies.length < maximumVariantCount) {
      acceptedStrategies.push(strategy);
    }
  }

  const percentagePerVariant = Math.floor(100 / (acceptedStrategies.length + 1));

  return acceptedStrategies.map((strategy) => ({
    key: toVariantValue(strategy).replaceAll('-', '_'),
    value: toVariantValue(strategy),
    strategy,
    percentageAllocation: percentagePerVariant,
  }));
}

function isStrategyJustified(strategy: HeroStrategy, foundKinds: Set<FindingKind>): boolean {
  const formatIsJustified = strategy.format === controlStrategy.format || foundKinds.has('lcp_image_legacy_format');
  const loadingIsJustified = strategy.loading === controlStrategy.loading || foundKinds.has('lcp_image_lazy_loaded');
  const preloadIsJustified = strategy.preload === controlStrategy.preload || foundKinds.has('lcp_image_not_prioritized');

  return formatIsJustified && loadingIsJustified && preloadIsJustified;
}
