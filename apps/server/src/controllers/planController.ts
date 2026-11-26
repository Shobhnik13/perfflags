import type {Request, Response} from 'express';

import {approveAndProvisionPlan, approveAndShipWinner, approveAndStartExperiment, getResults, refreshResults} from '../services/experimentService.js';
import {createPlanForScan, getPlanDetails, getPlansForScan, rejectPlan} from '../services/planService.js';
import {approvalBodySchema, planIdParamsSchema, scanIdParamsSchema, shipWinnerBodySchema} from './requestSchemas.js';

export async function postPlan(request: Request, response: Response) {
  const {scanId} = scanIdParamsSchema.parse(request.params);

  response.status(201).json({plan: await createPlanForScan(scanId)});
}

export async function listPlansForScan(request: Request, response: Response) {
  const {scanId} = scanIdParamsSchema.parse(request.params);

  response.json({plans: await getPlansForScan(scanId)});
}

export async function showPlan(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);

  response.json(await getPlanDetails(planId));
}

export async function approvePlan(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);
  const {approvedBy} = approvalBodySchema.parse(request.body);

  response.json({plan: await approveAndProvisionPlan(planId, approvedBy)});
}

export async function declinePlan(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);
  const {approvedBy} = approvalBodySchema.parse(request.body);

  response.json({plan: await rejectPlan(planId, approvedBy)});
}

export async function startPlanExperiment(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);
  const {approvedBy} = approvalBodySchema.parse(request.body);

  response.json({plan: await approveAndStartExperiment(planId, approvedBy)});
}

export async function showResults(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);

  response.json({results: await getResults(planId)});
}

export async function postResultsRefresh(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);

  response.json({results: await refreshResults(planId)});
}

export async function shipWinner(request: Request, response: Response) {
  const {planId} = planIdParamsSchema.parse(request.params);
  const {approvedBy, winningVariantKey} = shipWinnerBodySchema.parse(request.body);

  response.json({plan: await approveAndShipWinner(planId, approvedBy, winningVariantKey)});
}
