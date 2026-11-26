import type {Approval, ApprovalAction} from '@perfflags/experiment-contract';

import {formatClockTime} from '@/lib/format';

const actionDescriptions: Record<ApprovalAction, string> = {
  approve_plan: 'approved the plan and provisioned it in Flagsmith',
  reject_plan: 'rejected the plan',
  start_experiment: 'started the experiment',
  ship_winner: 'shipped the winner',
};

export function ApprovalTimeline({approvals}: {approvals: Approval[]}) {
  if (approvals.length === 0) {
    return <p className="card-text">No decisions yet. Every change to Flagsmith waits for a person.</p>;
  }

  return (
    <ol className="timeline">
      {approvals.map((approval) => (
        <li key={approval.id} className="timeline-item reveal">
          <span className="timeline-dot" />
          <span className="timeline-text">
            <strong>{approval.approvedBy}</strong> {actionDescriptions[approval.action]}
          </span>
          <span className="timeline-time">{formatClockTime(approval.createdAt)}</span>
        </li>
      ))}
    </ol>
  );
}
