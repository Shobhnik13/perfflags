import Anthropic from '@anthropic-ai/sdk';
import {betaZodOutputFormat} from '@anthropic-ai/sdk/helpers/beta/zod';
import {imageFormats, loadingModes} from '@perfflags/experiment-contract';
import {z} from 'zod';

import {environment} from '../config/environment.js';
import type {Finding} from '../domain/finding.js';
import {upstreamFailure} from '../errors/httpError.js';

const proposedVariantSchema = z.object({
  format: z.enum(imageFormats),
  loading: z.enum(loadingModes),
  preload: z.boolean(),
  reason: z.string(),
});

const proposalSchema = z.object({
  hypothesis: z.string(),
  rationale: z.string(),
  variants: z.array(proposedVariantSchema),
});

export type ProposedVariant = z.infer<typeof proposedVariantSchema>;
export type Proposal = z.infer<typeof proposalSchema>;

const anthropic = new Anthropic({apiKey: environment.ANTHROPIC_API_KEY});

const plannerInstructions = `You plan a web performance A/B test for one product page. The page has a single hero image, which is the Largest Contentful Paint element.

The page can only change the hero image in three ways, and each change must be justified by a finding:
- format: "jpeg" (current) or "avif". Use "avif" only if a lcp_image_legacy_format finding exists.
- loading: "lazy" (current) or "eager". Use "eager" only if a lcp_image_lazy_loaded finding exists.
- preload: false (current) or true. Use true only if a lcp_image_not_prioritized finding exists.

Propose one or two variants to test against the current page (the control). Prefer variants that separate effects, so the result says which change mattered: for example one variant with the cheapest fix alone and one with all justified fixes combined. Never propose a variant identical to the control or to another variant.

The experiment measures two metrics per visitor: lcp (Largest Contentful Paint in milliseconds, lower is better) and add_to_cart (whether the visitor added the product to the cart, higher is better).

Write the hypothesis as one testable sentence naming the expected effect on both metrics. Write the rationale in two or three plain sentences a product manager can follow. Give each variant a one-sentence reason.`;

export async function proposeExperiment(findings: Finding[]): Promise<Proposal> {
  const findingsSummary = findings.map((finding) => `- ${finding.kind}: ${finding.summary}`).join('\n');

  const response = await anthropic.beta.messages.parse({
    model: environment.ANTHROPIC_MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: {effort: 'medium', format: betaZodOutputFormat(proposalSchema)},
    system: plannerInstructions,
    messages: [{role: 'user', content: `Lighthouse findings for the page:\n${findingsSummary}`}],
  });

  if (response.stop_reason === 'refusal') {
    throw upstreamFailure('planning_agent', 'The model declined to plan this experiment');
  }

  if (!response.parsed_output) {
    throw upstreamFailure('planning_agent', `The model returned no usable plan (stop reason: ${response.stop_reason ?? 'unknown'})`);
  }

  return response.parsed_output;
}
