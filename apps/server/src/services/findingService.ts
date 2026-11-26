import {z} from 'zod';

import type {Finding} from '../domain/finding.js';
import type {LighthouseReport} from './lighthouseService.js';

const imageDeliveryDetailsSchema = z.object({
  items: z.array(
    z.object({
      url: z.string(),
      totalBytes: z.number(),
      wastedBytes: z.number(),
      subItems: z.object({items: z.array(z.object({reason: z.string(), wastedBytes: z.number()}))}).optional(),
    }),
  ),
});

const lcpDiscoveryDetailsSchema = z.object({
  items: z.array(z.unknown()),
});

const lcpDiscoveryChecklistSchema = z.object({
  type: z.literal('checklist'),
  items: z.object({
    priorityHinted: z.object({value: z.boolean()}).optional(),
    eagerlyLoaded: z.object({value: z.boolean()}).optional(),
  }),
});

const modernFormatReasonPattern = /modern image format/i;

export function extractFindings(report: LighthouseReport): Finding[] {
  return [...extractImageDeliveryFindings(report), ...extractLcpDiscoveryFindings(report)];
}

function extractImageDeliveryFindings(report: LighthouseReport): Finding[] {
  const parsedDetails = imageDeliveryDetailsSchema.safeParse(report.audits['image-delivery-insight']?.details);

  if (!parsedDetails.success) {
    return [];
  }

  return parsedDetails.data.items.flatMap((imageItem): Finding[] => {
    const formatSavings = imageItem.subItems?.items.find((subItem) => modernFormatReasonPattern.test(subItem.reason));

    if (!formatSavings) {
      return [];
    }

    return [
      {
        kind: 'lcp_image_legacy_format',
        summary: `${fileName(imageItem.url)} is ${formatBytes(imageItem.totalBytes)}; a modern format (AVIF) could save about ${formatBytes(formatSavings.wastedBytes)}`,
        resourceUrl: imageItem.url,
        wastedBytes: formatSavings.wastedBytes,
        wastedMs: null,
      },
    ];
  });
}

function extractLcpDiscoveryFindings(report: LighthouseReport): Finding[] {
  const parsedDetails = lcpDiscoveryDetailsSchema.safeParse(report.audits['lcp-discovery-insight']?.details);

  if (!parsedDetails.success) {
    return [];
  }

  const checklist = parsedDetails.data.items.map((item) => lcpDiscoveryChecklistSchema.safeParse(item)).find((result) => result.success)?.data;

  if (!checklist) {
    return [];
  }

  const findings: Finding[] = [];

  if (checklist.items.eagerlyLoaded?.value === false) {
    findings.push({
      kind: 'lcp_image_lazy_loaded',
      summary: 'The largest image on the page uses loading="lazy", so the browser waits for layout before fetching it',
      resourceUrl: null,
      wastedBytes: null,
      wastedMs: null,
    });
  }

  if (checklist.items.priorityHinted?.value === false) {
    findings.push({
      kind: 'lcp_image_not_prioritized',
      summary: 'The largest image has no fetchpriority="high" hint or preload, so it competes with other requests',
      resourceUrl: null,
      wastedBytes: null,
      wastedMs: null,
    });
  }

  return findings;
}

function fileName(resourceUrl: string): string {
  return new URL(resourceUrl).pathname.split('/').pop() ?? resourceUrl;
}

function formatBytes(byteCount: number): string {
  return byteCount >= 1024 * 1024 ? `${(byteCount / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(byteCount / 1024)} KB`;
}
