import type {CSSProperties} from 'react';

const flaggedFixes = [
  {name: 'Serve the hero image as AVIF', author: 'agent'},
  {name: 'Remove loading="lazy" from the hero', author: 'dev'},
  {name: 'Preload the hero with fetchpriority="high"', author: 'agent'},
];

const lineDelayMs = 320;

export function AgentTranscript() {
  const questionDelayMs = 1500 + flaggedFixes.length * lineDelayMs;

  return (
    <div className="transcript" aria-label="Fixes merged behind a feature flag, waiting to be turned on">
      <div className="transcript-bar">
        <span className="transcript-dot" />
        <span className="transcript-dot" />
        <span className="transcript-dot" />
        <span className="transcript-title">flag hero_image · production</span>
      </div>
      <div className="transcript-body">
        <p className="transcript-line transcript-user" style={{'--line-delay': '200ms'} as CSSProperties}>
          <span className="transcript-prompt">you ›</span> make the product page faster
        </p>
        <p className="transcript-line" style={{'--line-delay': '700ms'} as CSSProperties}>
          <span className="transcript-prompt">merged ›</span> {flaggedFixes.length} fixes, all behind the flag:
        </p>
        <ul className="transcript-fixes">
          {flaggedFixes.map((fix, fixIndex) => (
            <li key={fix.name} className="transcript-line" style={{'--line-delay': `${1000 + fixIndex * lineDelayMs}ms`} as CSSProperties}>
              <span className="transcript-flag-state">off</span> {fix.name} <span className="transcript-more">· {fix.author}</span>
            </li>
          ))}
        </ul>
        <p className="transcript-line" style={{'--line-delay': `${questionDelayMs - 300}ms`} as CSSProperties}>
          <span className="transcript-prompt">team ›</span> just turn them all on?
        </p>
        <p className="transcript-line transcript-question" style={{'--line-delay': `${questionDelayMs}ms`} as CSSProperties}>
          <span className="transcript-prompt">you ›</span> which ones actually help users?
          <span className="transcript-cursor" />
        </p>
      </div>
    </div>
  );
}
