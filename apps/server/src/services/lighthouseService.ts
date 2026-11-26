import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import {chromium} from 'playwright';

import {upstreamFailure} from '../errors/httpError.js';

export interface LighthouseReport {
  lighthouseVersion: string;
  performanceScore: number | null;
  largestContentfulPaintMs: number | null;
  audits: Record<string, {score: number | null; details?: unknown}>;
}

export async function runLighthouse(targetUrl: string): Promise<LighthouseReport> {
  const chrome = await chromeLauncher.launch({chromePath: chromium.executablePath(), chromeFlags: ['--headless=new']});

  try {
    const runnerResult = await lighthouse(targetUrl, {
      port: chrome.port,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['performance'],
      formFactor: 'mobile',
    });

    if (!runnerResult) {
      throw upstreamFailure('lighthouse', `Lighthouse returned no result for ${targetUrl}`);
    }

    const {lhr} = runnerResult;

    if (lhr.runtimeError) {
      throw upstreamFailure('lighthouse', lhr.runtimeError.message);
    }

    return {
      lighthouseVersion: lhr.lighthouseVersion,
      performanceScore: lhr.categories.performance?.score ?? null,
      largestContentfulPaintMs: lhr.audits['largest-contentful-paint']?.numericValue ?? null,
      audits: lhr.audits,
    };
  } finally {
    chrome.kill();
  }
}
