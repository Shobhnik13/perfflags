import {chromium, type Browser, type Page} from 'playwright';

import {environment} from '../config/environment.js';
import type {Plan} from '../domain/plan.js';
import type {TrafficRun, Visit} from '../domain/trafficRun.js';
import {invalidState, notFound} from '../errors/httpError.js';
import {
  failInterruptedTrafficRuns,
  finishTrafficRun,
  findRunningTrafficRunByPlanId,
  findTrafficRunById,
  insertTrafficRun,
  recordFailedVisit,
  recordVisit,
} from '../models/trafficRunModel.js';
import {getPlan, requirePlanStatus} from './planService.js';

const slowFourGNetwork = {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
};

const midRangePhoneCpuSlowdown = 4;
const pageReadyTimeoutMs = 45_000;
const settleAfterPaintMs = 500;
const shopEventsPath = '/api/shop/events';

export async function startTrafficRun(planId: string, requestedVisitors: number): Promise<TrafficRun> {
  const plan = await getPlan(planId);
  requirePlanStatus(plan, 'running');

  if (await findRunningTrafficRunByPlanId(planId)) {
    throw invalidState('A traffic run is already in progress for this plan');
  }

  const trafficRun = await insertTrafficRun(planId, requestedVisitors);
  void runVisitors(plan, trafficRun);

  return trafficRun;
}

export async function getTrafficRun(trafficRunId: string): Promise<TrafficRun> {
  const trafficRun = await findTrafficRunById(trafficRunId);

  if (!trafficRun) {
    throw notFound('traffic_run');
  }

  return trafficRun;
}

export function failInterruptedRuns(): Promise<number> {
  return failInterruptedTrafficRuns('The server restarted before this run finished');
}

async function runVisitors(plan: Plan, trafficRun: TrafficRun): Promise<void> {
  let browser: Browser | null = null;

  try {
    browser = await chromium.launch({headless: true});
    const launchedBrowser = browser;
    const visitorIndexes = Array.from({length: trafficRun.requestedVisitors}, (_, visitorIndex) => visitorIndex);
    let nextVisitorPosition = 0;

    const visitWorker = async () => {
      while (nextVisitorPosition < visitorIndexes.length) {
        const visitorIndex = visitorIndexes[nextVisitorPosition++];

        if (visitorIndex === undefined) {
          return;
        }

        if (!launchedBrowser.isConnected()) {
          throw new Error('The browser closed before the run finished');
        }

        const identity = `perfflags-${trafficRun.id.slice(0, 8)}-${visitorIndex}`;

        try {
          await recordVisit(trafficRun.id, await visitProductPage(launchedBrowser, plan.flagName, identity));
        } catch (error) {
          console.error(`Visit ${identity} failed`, error);
          await recordFailedVisit(trafficRun.id);
        }
      }
    };

    await Promise.all(Array.from({length: environment.TRAFFIC_CONCURRENCY}, visitWorker));
    await finishTrafficRun(trafficRun.id, 'completed', null);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`Traffic run ${trafficRun.id} failed`, error);
    await finishTrafficRun(trafficRun.id, 'failed', errorMessage);
  } finally {
    await browser?.close();
  }
}

async function visitProductPage(browser: Browser, flagName: string, identity: string): Promise<Visit> {
  const context = await browser.newContext({viewport: {width: 412, height: 915}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});

  try {
    const page = await context.newPage();
    await throttleLikeMidRangePhone(page);

    const productUrl = new URL(environment.SHOP_PRODUCT_URL);
    productUrl.searchParams.set('uid', identity);
    productUrl.searchParams.set('flag', flagName);

    await page.goto(productUrl.toString(), {waitUntil: 'load', timeout: pageReadyTimeoutMs});
    await page.waitForFunction(() => window.perfflagsVisit?.largestContentfulPaintMs != null, undefined, {timeout: pageReadyTimeoutMs});
    await page.waitForTimeout(settleAfterPaintMs);

    const visitState = await page.evaluate(() => ({
      variantKey: window.perfflagsVisit?.variantKey ?? 'unknown',
      largestContentfulPaintMs: window.perfflagsVisit?.largestContentfulPaintMs ?? null,
    }));

    if (visitState.largestContentfulPaintMs === null) {
      throw new Error('The page never reported a Largest Contentful Paint');
    }

    const addedToCart = visitState.largestContentfulPaintMs <= sampleVisitorPatienceMs();

    if (addedToCart) {
      await Promise.all([page.waitForResponse((response) => response.url().includes(shopEventsPath)), page.tap('#add-to-cart')]);
    }

    await page.evaluate(() => window.perfflagsVisit?.finish());

    return {identity, variantKey: visitState.variantKey, largestContentfulPaintMs: Math.round(visitState.largestContentfulPaintMs), addedToCart};
  } finally {
    await context.close();
  }
}

function sampleVisitorPatienceMs(): number {
  return environment.VISITOR_MIN_PATIENCE_MS + Math.random() * (environment.VISITOR_MAX_PATIENCE_MS - environment.VISITOR_MIN_PATIENCE_MS);
}

async function throttleLikeMidRangePhone(page: Page): Promise<void> {
  const devToolsSession = await page.context().newCDPSession(page);

  await devToolsSession.send('Network.enable');
  await devToolsSession.send('Network.emulateNetworkConditions', slowFourGNetwork);
  await devToolsSession.send('Emulation.setCPUThrottlingRate', {rate: midRangePhoneCpuSlowdown});
}
