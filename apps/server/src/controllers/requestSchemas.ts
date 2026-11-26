import {z} from 'zod';

export const scanIdParamsSchema = z.object({scanId: z.uuid()});

export const planIdParamsSchema = z.object({planId: z.uuid()});

export const trafficRunIdParamsSchema = z.object({trafficRunId: z.uuid()});

export const createScanBodySchema = z.object({targetUrl: z.url()});

export const approvalBodySchema = z.object({approvedBy: z.string().trim().min(1).max(100)});

export const shipWinnerBodySchema = approvalBodySchema.extend({winningVariantKey: z.string().min(1)});

export const startTrafficRunBodySchema = z.object({visitors: z.number().int().min(10).max(1000)});
