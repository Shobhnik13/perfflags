import type {Finding, FindingKind} from '@perfflags/experiment-contract';

interface FlaggedFix {
  name: string;
  codeChange: string;
  answersFinding: FindingKind;
}

const flaggedFixes: FlaggedFix[] = [
  {name: 'Serve the hero as AVIF', codeChange: 'src="hero.avif"', answersFinding: 'lcp_image_legacy_format'},
  {name: 'Load the hero eagerly', codeChange: 'loading="eager"', answersFinding: 'lcp_image_lazy_loaded'},
  {name: 'Preload and prioritise the hero', codeChange: '<link rel="preload"> + fetchpriority="high"', answersFinding: 'lcp_image_not_prioritized'},
];

export function FlaggedFixList({findings}: {findings: Finding[]}) {
  const foundKinds = new Set(findings.map((finding) => finding.kind));

  return (
    <div className="card flagged-fixes">
      {flaggedFixes.map((fix) => (
        <div key={fix.name} className="flagged-fix">
          <span className="flag-state">off</span>
          <div>
            <p className="finding-title">{fix.name}</p>
            <span className="mono muted">{fix.codeChange}</span>
          </div>
          <span className={foundKinds.has(fix.answersFinding) ? 'flagged-fix-match' : 'muted mono'}>
            {foundKinds.has(fix.answersFinding) ? 'answers a finding' : 'no matching finding'}
          </span>
        </div>
      ))}
    </div>
  );
}
