import type {Request, Response} from 'express';

import {getTrafficRun, startTrafficRun} from '../services/trafficService.js';
import {planIdParamsSchema, startTrafficRunBodySchema, trafficRunIdParamsSchema} from './requestSchemas.js';

export async function postTrafficRun(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);
  const {visitors} = startTrafficRunBodySchema.parse(request.body);

  response.status(202).json({trafficRun: await startTrafficRun(planId, visitors)});
}

export async function showTrafficRun(request: Request, response: Response) {
  const {trafficRunId} = trafficRunIdParamsSchema.parse(request.params);

  response.json({trafficRun: await getTrafficRun(trafficRunId)});
}
