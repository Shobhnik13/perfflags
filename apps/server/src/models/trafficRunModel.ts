import {databasePool} from '../db/databasePool.js';
import {requireFirstRow} from '../db/requireFirstRow.js';
import type {TrafficRun, TrafficRunStatus, VariantVisitSummary, Visit} from '../domain/trafficRun.js';

interface TrafficRunRow {
  id: string;
  plan_id: string;
  requested_visitors: number;
  completed_visitors: number;
  failed_visitors: number;
  status: TrafficRunStatus;
  error_message: string | null;
  created_at: Date;
  finished_at: Date | null;
}

interface VariantVisitSummaryRow {
  variant_key: string;
  visitors: string;
  average_largest_contentful_paint_ms: string;
  add_to_cart_rate: string;
}

export async function insertTrafficRun(planId: string, requestedVisitors: number): Promise<TrafficRun> {
  const result = await databasePool.query<TrafficRunRow>('INSERT INTO traffic_runs (plan_id, requested_visitors) VALUES ($1, $2) RETURNING *', [
    planId,
    requestedVisitors,
  ]);
  return toTrafficRun(requireFirstRow(result.rows, 'Insert'));
}

export async function findTrafficRunById(trafficRunId: string): Promise<TrafficRun | null> {
  const result = await databasePool.query<TrafficRunRow>('SELECT * FROM traffic_runs WHERE id = $1', [trafficRunId]);
  const row = result.rows[0];

  return row ? toTrafficRun(row) : null;
}

export async function findRunningTrafficRunByPlanId(planId: string): Promise<TrafficRun | null> {
  const result = await databasePool.query<TrafficRunRow>(`SELECT * FROM traffic_runs WHERE plan_id = $1 AND status = 'running' LIMIT 1`, [planId]);
  const row = result.rows[0];

  return row ? toTrafficRun(row) : null;
}

export async function listTrafficRunsByPlanId(planId: string): Promise<TrafficRun[]> {
  const result = await databasePool.query<TrafficRunRow>('SELECT * FROM traffic_runs WHERE plan_id = $1 ORDER BY created_at DESC', [planId]);

  return result.rows.map(toTrafficRun);
}

export async function recordVisit(trafficRunId: string, visit: Visit): Promise<void> {
  await databasePool.query(
    `WITH inserted_visit AS (
       INSERT INTO visits (traffic_run_id, identity, variant_key, largest_contentful_paint_ms, added_to_cart)
       VALUES ($1, $2, $3, $4, $5)
     )
     UPDATE traffic_runs SET completed_visitors = completed_visitors + 1 WHERE id = $1`,
    [trafficRunId, visit.identity, visit.variantKey, visit.largestContentfulPaintMs, visit.addedToCart],
  );
}

export async function recordFailedVisit(trafficRunId: string): Promise<void> {
  await databasePool.query('UPDATE traffic_runs SET failed_visitors = failed_visitors + 1 WHERE id = $1', [trafficRunId]);
}

export async function finishTrafficRun(trafficRunId: string, status: Exclude<TrafficRunStatus, 'running'>, errorMessage: string | null): Promise<void> {
  await databasePool.query('UPDATE traffic_runs SET status = $2, error_message = $3, finished_at = NOW() WHERE id = $1', [trafficRunId, status, errorMessage]);
}

export async function failInterruptedTrafficRuns(errorMessage: string): Promise<number> {
  const result = await databasePool.query(`UPDATE traffic_runs SET status = 'failed', error_message = $1, finished_at = NOW() WHERE status = 'running'`, [
    errorMessage,
  ]);

  return result.rowCount ?? 0;
}

export async function summarizeVisitsByVariant(planId: string): Promise<VariantVisitSummary[]> {
  const result = await databasePool.query<VariantVisitSummaryRow>(
    `SELECT visits.variant_key,
            COUNT(*) AS visitors,
            AVG(visits.largest_contentful_paint_ms) AS average_largest_contentful_paint_ms,
            AVG(CASE WHEN visits.added_to_cart THEN 1 ELSE 0 END) AS add_to_cart_rate
     FROM visits
     JOIN traffic_runs ON traffic_runs.id = visits.traffic_run_id
     WHERE traffic_runs.plan_id = $1
     GROUP BY visits.variant_key
     ORDER BY visits.variant_key`,
    [planId],
  );

  return result.rows.map((row) => ({
    variantKey: row.variant_key,
    visitors: Number(row.visitors),
    averageLargestContentfulPaintMs: Number(row.average_largest_contentful_paint_ms),
    addToCartRate: Number(row.add_to_cart_rate),
  }));
}

function toTrafficRun(row: TrafficRunRow): TrafficRun {
  return {
    id: row.id,
    planId: row.plan_id,
    requestedVisitors: row.requested_visitors,
    completedVisitors: row.completed_visitors,
    failedVisitors: row.failed_visitors,
    status: row.status,
    errorMessage: row.error_message,
    createdAt: row.created_at.toISOString(),
    finishedAt: row.finished_at?.toISOString() ?? null,
  };
}
