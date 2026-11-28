import type {Scan} from '@perfflags/experiment-contract';
import Link from 'next/link';
import type {CSSProperties} from 'react';

import {ArrowRightIcon} from '@/components/icons';
import {NewScanForm} from '@/components/NewScanForm';
import {ScoreRing} from '@/components/ScoreRing';
import {describeUrlPath, formatMilliseconds, formatRelativeTime} from '@/lib/format';
import {fetchFromApi} from '@/lib/perfflagsApi';
import {dashboardRoutes} from '@/lib/routes';

export const dynamic = 'force-dynamic';

const defaultScanTargetUrl = process.env.SHOP_PRODUCT_URL ?? 'http://localhost:3000/shop/product';

export default async function DashboardHomePage() {
  const {scans} = await fetchFromApi<{scans: Scan[]}>('/scans');

  return (
    <>
      <section className="page-hero reveal">
        <p className="eyebrow">Feature flag experiments on Flagsmith</p>
        <h1 className="page-title">Find out which fixes behind your flags actually help users.</h1>
        <p className="page-subtitle">
          Scan the live page, let the agent design an experiment from the fixes already behind your flag, measure real load times in real browsers, and turn on
          only the winner. A person approves every change.
        </p>
      </section>

      <section className="reveal" style={{'--stagger': '80ms'} as CSSProperties}>
        <NewScanForm defaultTargetUrl={defaultScanTargetUrl} />
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Recent scans</h2>
          <span className="section-note">{scans.length === 0 ? 'None yet' : `${scans.length} ${scans.length === 1 ? 'scan' : 'scans'}`}</span>
        </div>

        {scans.length === 0 ? (
          <div className="empty-state">Scan the demo shop to get started.</div>
        ) : (
          <div className="stack">
            {scans.map((scan, scanIndex) => (
              <Link
                key={scan.id}
                href={dashboardRoutes.scan(scan.id)}
                className="card card-interactive scan-row reveal"
                style={{'--stagger': `${120 + scanIndex * 50}ms`} as CSSProperties}
              >
                <ScoreRing score={scan.performanceScore} size={48} />
                <div>
                  <div className="scan-row-url">{describeUrlPath(scan.targetUrl)}</div>
                  <div className="scan-row-meta">
                    LCP {formatMilliseconds(scan.largestContentfulPaintMs)} · {scan.findings.length} findings · {formatRelativeTime(scan.createdAt)}
                  </div>
                </div>
                <span className="scan-row-arrow">
                  <ArrowRightIcon />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
