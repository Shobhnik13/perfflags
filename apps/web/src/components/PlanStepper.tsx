import type {PlanStatus} from '@perfflags/experiment-contract';

import {CheckIcon} from './icons';

interface StepDefinition {
  name: string;
  detail: string;
  completedBy: PlanStatus[];
  currentAt: PlanStatus[];
}

const steps: StepDefinition[] = [
  {name: 'Review plan', detail: 'Agent proposed variants', completedBy: ['approved', 'provisioned', 'running', 'shipped'], currentAt: ['proposed']},
  {name: 'Provision', detail: 'Flag, variants, metrics', completedBy: ['provisioned', 'running', 'shipped'], currentAt: ['approved']},
  {name: 'Run experiment', detail: 'Real browsers, real LCP', completedBy: ['shipped'], currentAt: ['provisioned', 'running']},
  {name: 'Ship winner', detail: 'Same flag, 100% rollout', completedBy: ['shipped'], currentAt: []},
];

export function PlanStepper({status}: {status: PlanStatus}) {
  return (
    <ol className="stepper" aria-label="Experiment progress">
      {steps.map((step, stepIndex) => {
        const isDone = step.completedBy.includes(status);
        const isCurrent = step.currentAt.includes(status);

        return (
          <li key={step.name} className={`step ${isDone ? 'step-done' : ''} ${isCurrent ? 'step-current' : ''}`} aria-current={isCurrent ? 'step' : undefined}>
            <span className="step-index">{isDone ? <CheckIcon size={13} /> : stepIndex + 1}</span>
            <span className="step-name">{step.name}</span>
            <span className="step-detail">{step.detail}</span>
          </li>
        );
      })}
    </ol>
  );
}
