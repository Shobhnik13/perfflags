import type {HeroStrategy} from './heroStrategy.ts';

export const findingKinds = ['lcp_image_lazy_loaded', 'lcp_image_legacy_format', 'lcp_image_not_prioritized'] as const;

export type FindingKind = (typeof findingKinds)[number];

export interface Finding {
  kind: FindingKind;
  summary: string;
  resourceUrl: string | null;
  wastedBytes: number | null;
  wastedMs: number | null;
}

export interface Scan {
  id: string;
  targetUrl: string;
  lighthouseVersion: string;
  performanceScore: number | null;
  largestContentfulPaintMs: number | null;
  findings: Finding[];
  createdAt: string;
}

export const planStatuses = ['proposed', 'approved', 'rejected', 'provisioned', 'running', 'shipped'] as const;

export type PlanStatus = (typeof planStatuses)[number];

export interface PlanVariant {
  key: string;
  value: string;
  strategy: HeroStrategy;
  percentageAllocation: number;
}

export interface Plan {
  id: string;
  scanId: string;
  flagName: string;
  hypothesis: string;
  rationale: string;
  variants: PlanVariant[];
  status: PlanStatus;
  flagsmithFeatureId: number | null;
  flagsmithExperimentId: number | null;
  winningVariantKey: string | null;
  createdAt: string;
  updatedAt: string;
}

export const approvalActions = ['approve_plan', 'reject_plan', 'start_experiment', 'ship_winner'] as const;

export type ApprovalAction = (typeof approvalActions)[number];

export interface Approval {
  id: string;
  planId: string;
  action: ApprovalAction;
  approvedBy: string;
  createdAt: string;
}

export type TrafficRunStatus = 'running' | 'completed' | 'failed';

export interface TrafficRun {
  id: string;
  planId: string;
  requestedVisitors: number;
  completedVisitors: number;
  failedVisitors: number;
  status: TrafficRunStatus;
  errorMessage: string | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface Visit {
  identity: string;
  variantKey: string;
  largestContentfulPaintMs: number;
  addedToCart: boolean;
}

export interface VariantVisitSummary {
  variantKey: string;
  visitors: number;
  averageLargestContentfulPaintMs: number;
  addToCartRate: number;
}

export interface PlanDetails {
  plan: Plan;
  approvals: Approval[];
  trafficRuns: TrafficRun[];
}

export interface ExperimentStatus {
  id: number;
  status: string;
  rollout_decision: string | null;
  rollout_variant: number | null;
}

export interface BayesianInference {
  lift: number;
  credibleIntervalLow: number;
  credibleIntervalHigh: number;
  chanceToWin: number;
}

export interface VariantMetricResult {
  variantKey: string;
  sampleSize: number;
  mean: number | null;
  inference: BayesianInference | null;
}

export interface MetricResult {
  metricId: number;
  name: string;
  event: string;
  aggregation: string;
  direction: string;
  variants: VariantMetricResult[];
}

export interface FlagsmithVerdict {
  asOf: string | null;
  isFinal: boolean;
  sampleRatioMismatchPValue: number | null;
  metrics: MetricResult[];
}

export interface ExperimentResults {
  experiment: ExperimentStatus | null;
  experimentUrl: string;
  verdict: FlagsmithVerdict | null;
  flagsmithResults: unknown;
  flagsmithError: string | null;
  measuredVisits: VariantVisitSummary[];
}
