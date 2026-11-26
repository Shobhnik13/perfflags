import type {PlanDetails} from '@perfflags/experiment-contract';
import Link from 'next/link';

import {ActionButton} from '@/components/ActionButton';
import {ApprovalTimeline} from '@/components/ApprovalTimeline';
import {ApproverField} from '@/components/ApproverField';
import {ArrowLeftIcon, CheckIcon} from '@/components/icons';
import {PlanStepper} from '@/components/PlanStepper';
import {ResultsPanel} from '@/components/ResultsPanel';
import {StatusBadge} from '@/components/StatusBadge';
import {TrafficRunPanel} from '@/components/TrafficRunPanel';
import {VariantCards} from '@/components/VariantCards';
import {fetchFromApi} from '@/lib/perfflagsApi';
import {dashboardRoutes} from '@/lib/routes';
import {presentVariants} from '@/lib/variantPresentation';

export const dynamic = 'force-dynamic';

interface PlanPageProps {
  params: Promise<{planId: string}>;
}

export default async function PlanPage({params}: PlanPageProps) {
  const {planId} = await params;
  const {plan, approvals, trafficRuns} = await fetchFromApi<PlanDetails>(`/plans/${planId}`);
  const variants = presentVariants(plan.variants);
  const hasExperiment = plan.flagsmithExperimentId !== null;

  return (
    <>
      <section className="page-hero reveal">
        <Link href={dashboardRoutes.scan(plan.scanId)} className="breadcrumb">
          <ArrowLeftIcon size={14} /> Back to scan
        </Link>
        <div className="action-bar" style={{marginBottom: 14}}>
          <StatusBadge status={plan.status} />
          <span className="mono muted">{plan.flagName}</span>
        </div>
        <h1 className="page-title">Hero image experiment</h1>
        <p className="page-subtitle">{plan.rationale}</p>
      </section>

      <PlanStepper status={plan.status} />

      <section className="section card reveal">
        <p className="eyebrow">Hypothesis</p>
        <p className="hypothesis">{plan.hypothesis}</p>
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Arms</h2>
          <span className="section-note">Flagsmith splits traffic by identity</span>
        </div>
        <VariantCards variants={variants} />
      </section>

      {plan.status === 'proposed' || plan.status === 'provisioned' ? (
        <section className="section card stack reveal">
          <div>
            <h3 className="card-title">{plan.status === 'proposed' ? 'Approve this plan' : 'Start the experiment'}</h3>
            <p className="card-text">
              {plan.status === 'proposed'
                ? 'Approving creates the multivariate flag, its keyed variants, the lcp and add_to_cart metrics, and the experiment in Flagsmith. Nothing is served until you start it.'
                : 'Starting locks the flag and begins splitting real traffic between the arms.'}
            </p>
          </div>
          <div className="action-bar">
            <ApproverField />
            {plan.status === 'proposed' ? (
              <>
                <ActionButton
                  apiPath={`/plans/${plan.id}/approve`}
                  label={
                    <>
                      <CheckIcon /> Approve and provision
                    </>
                  }
                  pendingLabel="Creating in Flagsmith…"
                  requiresApprover
                />
                <ActionButton apiPath={`/plans/${plan.id}/reject`} label="Reject" pendingLabel="Rejecting…" variant="ghost" requiresApprover />
              </>
            ) : (
              <ActionButton apiPath={`/plans/${plan.id}/start`} label="Approve and start" pendingLabel="Starting…" requiresApprover />
            )}
          </div>
        </section>
      ) : null}

      {plan.status === 'running' ? (
        <section className="section">
          <div className="action-bar" style={{marginBottom: 14}}>
            <ApproverField />
          </div>
          <TrafficRunPanel planId={plan.id} latestTrafficRun={trafficRuns[0] ?? null} canSendTraffic />
        </section>
      ) : null}

      {hasExperiment && (plan.status === 'running' || plan.status === 'shipped') ? (
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Results</h2>
          </div>
          <ResultsPanel planId={plan.id} status={plan.status} variants={variants} winningVariantKey={plan.winningVariantKey} />
        </section>
      ) : null}

      <section className="section card">
        <h3 className="card-title">Decision log</h3>
        <ApprovalTimeline approvals={approvals} />
      </section>
    </>
  );
}
