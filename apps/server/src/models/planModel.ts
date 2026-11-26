import {databasePool} from '../db/databasePool.js';
import {requireFirstRow} from '../db/requireFirstRow.js';
import type {Plan, PlanStatus, PlanVariant} from '../domain/plan.js';

interface PlanRow {
  id: string;
  scan_id: string;
  flag_name: string;
  hypothesis: string;
  rationale: string;
  variants: PlanVariant[];
  status: PlanStatus;
  flagsmith_feature_id: number | null;
  flagsmith_experiment_id: number | null;
  winning_variant_key: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface NewPlan {
  scanId: string;
  flagName: string;
  hypothesis: string;
  rationale: string;
  variants: PlanVariant[];
}

export interface PlanChanges {
  status?: PlanStatus;
  flagsmithFeatureId?: number;
  flagsmithExperimentId?: number;
  winningVariantKey?: string;
}

const changeColumns: Record<keyof PlanChanges, string> = {
  status: 'status',
  flagsmithFeatureId: 'flagsmith_feature_id',
  flagsmithExperimentId: 'flagsmith_experiment_id',
  winningVariantKey: 'winning_variant_key',
};

export async function insertPlan(newPlan: NewPlan): Promise<Plan> {
  const result = await databasePool.query<PlanRow>(
    `INSERT INTO plans (scan_id, flag_name, hypothesis, rationale, variants)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [newPlan.scanId, newPlan.flagName, newPlan.hypothesis, newPlan.rationale, JSON.stringify(newPlan.variants)],
  );
  return toPlan(requireFirstRow(result.rows, 'Insert'));
}

export async function findPlanById(planId: string): Promise<Plan | null> {
  const result = await databasePool.query<PlanRow>('SELECT * FROM plans WHERE id = $1', [planId]);
  const row = result.rows[0];

  return row ? toPlan(row) : null;
}

export async function listPlansByScanId(scanId: string): Promise<Plan[]> {
  const result = await databasePool.query<PlanRow>('SELECT * FROM plans WHERE scan_id = $1 ORDER BY created_at DESC', [scanId]);

  return result.rows.map(toPlan);
}

export async function updatePlan(planId: string, changes: PlanChanges): Promise<Plan> {
  const changedFields = Object.entries(changes).filter(([, value]) => value !== undefined) as [keyof PlanChanges, PlanChanges[keyof PlanChanges]][];
  const assignments = changedFields.map(([field], index) => `${changeColumns[field]} = $${index + 2}`);
  const values = changedFields.map(([, value]) => value);

  const result = await databasePool.query<PlanRow>(`UPDATE plans SET ${[...assignments, 'updated_at = NOW()'].join(', ')} WHERE id = $1 RETURNING *`, [
    planId,
    ...values,
  ]);
  return toPlan(requireFirstRow(result.rows, 'Plan update'));
}

function toPlan(row: PlanRow): Plan {
  return {
    id: row.id,
    scanId: row.scan_id,
    flagName: row.flag_name,
    hypothesis: row.hypothesis,
    rationale: row.rationale,
    variants: row.variants,
    status: row.status,
    flagsmithFeatureId: row.flagsmith_feature_id,
    flagsmithExperimentId: row.flagsmith_experiment_id,
    winningVariantKey: row.winning_variant_key,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
