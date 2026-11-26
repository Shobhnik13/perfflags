'use client';

import {useRouter} from 'next/navigation';
import {useState, useTransition, type ReactNode} from 'react';

import {requestFromBrowser} from '@/lib/perfflagsApi';
import {dashboardRoutes} from '@/lib/routes';

import {useApproverName} from './useApproverName';

interface ActionButtonProps {
  apiPath: string;
  label: ReactNode;
  pendingLabel: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  requiresApprover?: boolean;
  extraBody?: Record<string, unknown>;
  redirectToCreatedPlan?: boolean;
}

export function ActionButton({
  apiPath,
  label,
  pendingLabel,
  variant = 'primary',
  requiresApprover = false,
  extraBody,
  redirectToCreatedPlan = false,
}: ActionButtonProps) {
  const router = useRouter();
  const [approverName] = useApproverName();
  const [isRequestPending, setIsRequestPending] = useState(false);
  const [isRefreshing, startRefresh] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = isRequestPending || isRefreshing;
  const isMissingApprover = requiresApprover && approverName.trim() === '';

  const runAction = async () => {
    setErrorMessage(null);
    setIsRequestPending(true);

    try {
      const responseBody = await requestFromBrowser<unknown>(apiPath, {
        method: 'POST',
        body: {...(requiresApprover ? {approvedBy: approverName.trim()} : {}), ...extraBody},
      });
      const destination = redirectToCreatedPlan ? createdPlanPath(responseBody) : null;

      startRefresh(() => {
        if (destination) {
          router.push(destination);
        } else {
          router.refresh();
        }
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setIsRequestPending(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        className={`button button-${variant}`}
        onClick={runAction}
        disabled={isBusy || isMissingApprover}
        title={isMissingApprover ? 'Enter your name to approve' : undefined}
      >
        {isBusy ? <span className="spinner" /> : null}
        {isBusy ? pendingLabel : label}
      </button>
      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
    </div>
  );
}

function createdPlanPath(responseBody: unknown): string | null {
  if (typeof responseBody !== 'object' || responseBody === null || !('plan' in responseBody)) {
    return null;
  }

  const {plan} = responseBody;

  return typeof plan === 'object' && plan !== null && 'id' in plan && typeof plan.id === 'string' ? dashboardRoutes.plan(plan.id) : null;
}
