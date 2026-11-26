import {shopEventNames} from '@perfflags/experiment-contract';
import {z} from 'zod';

import {getFlagsmith} from '@/lib/flagsmithServer';

const shopEventSchema = z.object({
  identity: z.string().min(1).max(200),
  event: z.enum([shopEventNames.largestContentfulPaint, shopEventNames.addToCart]),
  value: z.number().nonnegative().max(120_000).optional(),
});

export async function POST(request: Request) {
  const parsedEvent = shopEventSchema.safeParse(parseJson(await request.text()));

  if (!parsedEvent.success) {
    return Response.json({error: {code: 'invalid_event', issues: parsedEvent.error.issues}}, {status: 400});
  }

  const {identity, event, value} = parsedEvent.data;
  const flagsmith = getFlagsmith();

  flagsmith.trackEvent(event, {identifier: identity, ...(value === undefined ? {} : {value})});
  await flagsmith.flushEvents();

  return new Response(null, {status: 204});
}

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}
