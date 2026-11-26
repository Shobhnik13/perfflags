import type {PlanStatus} from '@perfflags/experiment-contract';

const statusLabels: Record<PlanStatus, string> = {
  proposed: 'Awaiting approval',
  approved: 'Approved',
  rejected: 'Rejected',
  provisioned: 'Ready to start',
  running: 'Running',
  shipped: 'Shipped',
};

export function StatusBadge({status}: {status: PlanStatus}) {
  return (
    <span className={`badge badge-${status}`}>
      <span className="badge-dot" />
      {statusLabels[status]}
    </span>
  );
}
