import type {Finding, FindingKind} from '@perfflags/experiment-contract';
import type {CSSProperties, ReactNode} from 'react';

import {ImageIcon, SparkIcon, TimerIcon} from './icons';

const findingPresentation: Record<FindingKind, {title: string; icon: ReactNode}> = {
  lcp_image_legacy_format: {title: 'Heavy image format', icon: <ImageIcon />},
  lcp_image_lazy_loaded: {title: 'Main image is lazy-loaded', icon: <TimerIcon />},
  lcp_image_not_prioritized: {title: 'Main image is not prioritized', icon: <SparkIcon />},
};

export function FindingList({findings}: {findings: Finding[]}) {
  if (findings.length === 0) {
    return <div className="empty-state">Lighthouse found nothing a hero image experiment could fix.</div>;
  }

  return (
    <div className="stack">
      {findings.map((finding, findingIndex) => (
        <div key={finding.kind} className="card finding reveal" style={{'--stagger': `${findingIndex * 70}ms`} as CSSProperties}>
          <span className="finding-icon">{findingPresentation[finding.kind].icon}</span>
          <div>
            <p className="finding-title">{findingPresentation[finding.kind].title}</p>
            <p className="finding-summary">{finding.summary}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
