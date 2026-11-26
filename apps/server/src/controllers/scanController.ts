import type {Request, Response} from 'express';

import {createScan, getRecentScans, getScan} from '../services/scanService.js';
import {createScanBodySchema, scanIdParamsSchema} from './requestSchemas.js';

export async function postScan(request: Request, response: Response) {
  const {targetUrl} = createScanBodySchema.parse(request.body);

  response.status(201).json({scan: await createScan(targetUrl)});
}

export async function listScans(_request: Request, response: Response) {
  response.json({scans: await getRecentScans()});
}

export async function showScan(request: Request, response: Response) {
  const {scanId} = scanIdParamsSchema.parse(request.params);

  response.json({scan: await getScan(scanId)});
}
