import {databasePool} from '../db/databasePool.js';
import {requireFirstRow} from '../db/requireFirstRow.js';
import type {Approval, ApprovalAction} from '../domain/plan.js';

interface ApprovalRow {
  id: string;
  plan_id: string;
  action: ApprovalAction;
  approved_by: string;
  created_at: Date;
}

export async function insertApproval(planId: string, action: ApprovalAction, approvedBy: string): Promise<Approval> {
  const result = await databasePool.query<ApprovalRow>('INSERT INTO approvals (plan_id, action, approved_by) VALUES ($1, $2, $3) RETURNING *', [
    planId,
    action,
    approvedBy,
  ]);
  return toApproval(requireFirstRow(result.rows, 'Insert'));
}

export async function listApprovalsByPlanId(planId: string): Promise<Approval[]> {
  const result = await databasePool.query<ApprovalRow>('SELECT * FROM approvals WHERE plan_id = $1 ORDER BY created_at ASC', [planId]);

  return result.rows.map(toApproval);
}

function toApproval(row: ApprovalRow): Approval {
  return {
    id: row.id,
    planId: row.plan_id,
    action: row.action,
    approvedBy: row.approved_by,
    createdAt: row.created_at.toISOString(),
  };
}
