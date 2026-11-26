import type {Scan} from '../domain/scan.js';
import {notFound} from '../errors/httpError.js';
import {findScanById, insertScan, listRecentScans} from '../models/scanModel.js';
import {extractFindings} from './findingService.js';
import {runLighthouse} from './lighthouseService.js';

const recentScanLimit = 20;

export async function createScan(targetUrl: string): Promise<Scan> {
  const report = await runLighthouse(targetUrl);

  return insertScan({
    targetUrl,
    lighthouseVersion: report.lighthouseVersion,
    performanceScore: report.performanceScore,
    largestContentfulPaintMs: report.largestContentfulPaintMs,
    findings: extractFindings(report),
  });
}

export async function getScan(scanId: string): Promise<Scan> {
  const scan = await findScanById(scanId);

  if (!scan) {
    throw notFound('scan');
  }

  return scan;
}

export function getRecentScans(): Promise<Scan[]> {
  return listRecentScans(recentScanLimit);
}
