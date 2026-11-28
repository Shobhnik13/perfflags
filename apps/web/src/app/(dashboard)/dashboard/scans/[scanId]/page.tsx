import type {Plan, Scan} from '@perfflags/experiment-contract';
import Link from 'next/link';
import type {CSSProperties} from 'react';

import {ActionButton} from '@/components/ActionButton';
import {CountUp} from '@/components/CountUp';
import {FindingList} from '@/components/FindingList';
import {FlaggedFixList} from '@/components/FlaggedFixList';
import {ArrowLeftIcon, ArrowRightIcon, SparkIcon} from '@/components/icons';
import {ScoreRing} from '@/components/ScoreRing';
import {StatTile} from '@/components/StatTile';
import {StatusBadge} from '@/components/StatusBadge';
import {describeUrlPath, formatRelativeTime} from '@/lib/format';
import {fetchFromApi} from '@/lib/perfflagsApi';
import {dashboardRoutes} from '@/lib/routes';

export const dynamic = 'force-dynamic';

interface ScanPageProps {
  params: Promise<{scanId: string}>;
}

export default async function ScanPage({params}: ScanPageProps) {
  const {scanId} = await params;
  const [{scan}, {plans}] = await Promise.all([fetchFromApi<{scan: Scan}>(`/scans/${scanId}`), fetchFromApi<{plans: Plan[]}>(`/scans/${scanId}/plans`)]);

  return (
    <>
      <section className="page-hero reveal">
        <Link href={dashboardRoutes.home} className="breadcrumb">
          <ArrowLeftIcon size={14} /> All scans
        </Link>
        <p className="eyebrow">Lighthouse {scan.lighthouseVersion} · mobile</p>
        <h1 className="page-title">{describeUrlPath(scan.targetUrl)}</h1>
        <p className="page-subtitle">
          Scanned {formatRelativeTime(scan.createdAt)}. Lighthouse sees what every user gets today, with all fixes behind the flag switched off.
        </p>
      </section>

      <section className="grid-three">
        <div className="card score-tile reveal">
          <ScoreRing score={scan.performanceScore} size={64} />
          <div className="stat-tile">
            <span className="stat-label">Performance score</span>
            <span className="stat-caption">out of 100</span>
          </div>
        </div>
        <StatTile
          label="Largest Contentful Paint"
          value={scan.largestContentfulPaintMs === null ? '—' : <CountUp value={scan.largestContentfulPaintMs} unit="milliseconds" />}
          caption="simulated, mobile"
          revealDelayMs={70}
        />
        <StatTile
          label="Findings"
          value={<CountUp value={scan.findings.length} unit="integer" />}
          caption="that a hero image experiment can test"
          revealDelayMs={140}
        />
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">What Lighthouse found</h2>
        </div>
        <FindingList findings={scan.findings} />
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Fixes behind the flag</h2>
          <span className="section-note">already in the code, switched off for every user</span>
        </div>
        <FlaggedFixList findings={scan.findings} />
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Experiment plans</h2>
          {scan.findings.length > 0 ? (
            <ActionButton
              apiPath={`/scans/${scan.id}/plans`}
              label={
                <>
                  <SparkIcon /> Ask the agent for a plan
                </>
              }
              pendingLabel="Agent is planning…"
              redirectToCreatedPlan
            />
          ) : null}
        </div>

        {plans.length === 0 ? (
          <div className="empty-state">No plans yet. The agent reads the findings and proposes variants to test against the current page.</div>
        ) : (
          <div className="stack">
            {plans.map((plan, planIndex) => (
              <Link
                key={plan.id}
                href={dashboardRoutes.plan(plan.id)}
                className="card card-interactive scan-row reveal"
                style={{'--stagger': `${planIndex * 60}ms`} as CSSProperties}
              >
                <StatusBadge status={plan.status} />
                <div>
                  <div className="scan-row-url">{plan.hypothesis}</div>
                  <div className="scan-row-meta">
                    <span className="mono">{plan.flagName}</span> · {plan.variants.length + 1} arms · {formatRelativeTime(plan.createdAt)}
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
