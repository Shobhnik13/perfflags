import {databasePool} from '../db/databasePool.js';
import {requireFirstRow} from '../db/requireFirstRow.js';
import type {Finding} from '../domain/finding.js';
import type {Scan} from '../domain/scan.js';

interface ScanRow {
  id: string;
  target_url: string;
  lighthouse_version: string;
  performance_score: string | null;
  largest_contentful_paint_ms: string | null;
  findings: Finding[];
  created_at: Date;
}

export interface NewScan {
  targetUrl: string;
  lighthouseVersion: string;
  performanceScore: number | null;
  largestContentfulPaintMs: number | null;
  findings: Finding[];
}

export async function insertScan(newScan: NewScan): Promise<Scan> {
  const result = await databasePool.query<ScanRow>(
    `INSERT INTO scans (target_url, lighthouse_version, performance_score, largest_contentful_paint_ms, findings)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [newScan.targetUrl, newScan.lighthouseVersion, newScan.performanceScore, newScan.largestContentfulPaintMs, JSON.stringify(newScan.findings)],
  );

  return toScan(requireFirstRow(result.rows, 'Insert'));
}

export async function findScanById(scanId: string): Promise<Scan | null> {
  const result = await databasePool.query<ScanRow>('SELECT * FROM scans WHERE id = $1', [scanId]);
  const row = result.rows[0];

  return row ? toScan(row) : null;
}

export async function listRecentScans(limit: number): Promise<Scan[]> {
  const result = await databasePool.query<ScanRow>('SELECT * FROM scans ORDER BY created_at DESC LIMIT $1', [limit]);

  return result.rows.map(toScan);
}

function toScan(row: ScanRow): Scan {
  return {
    id: row.id,
    targetUrl: row.target_url,
    lighthouseVersion: row.lighthouse_version,
    performanceScore: row.performance_score === null ? null : Number(row.performance_score),
    largestContentfulPaintMs: row.largest_contentful_paint_ms === null ? null : Number(row.largest_contentful_paint_ms),
    findings: row.findings,
    createdAt: row.created_at.toISOString(),
  };
}
