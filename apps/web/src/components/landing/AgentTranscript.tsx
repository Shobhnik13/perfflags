import type {CSSProperties} from 'react';

const suggestedFixes = [
  'Convert the hero image to AVIF',
  'Remove loading="lazy" from the hero',
  'Add fetchpriority="high" and a preload',
  'Inline the critical CSS',
  'Defer the analytics script',
  'Self-host the web fonts',
];

const lineDelayMs = 260;

export function AgentTranscript() {
  return (
    <div className="transcript" aria-label="An AI agent suggesting performance fixes">
      <div className="transcript-bar">
        <span className="transcript-dot" />
        <span className="transcript-dot" />
        <span className="transcript-dot" />
        <span className="transcript-title">agent session</span>
      </div>
      <div className="transcript-body">
        <p className="transcript-line transcript-user" style={{'--line-delay': '200ms'} as CSSProperties}>
          <span className="transcript-prompt">you ›</span> make the product page faster
        </p>
        <p className="transcript-line" style={{'--line-delay': '700ms'} as CSSProperties}>
          <span className="transcript-prompt">agent ›</span> Done. I applied {suggestedFixes.length + 94} improvements:
        </p>
        <ul className="transcript-fixes">
          {suggestedFixes.map((fix, fixIndex) => (
            <li key={fix} className="transcript-line" style={{'--line-delay': `${1000 + fixIndex * lineDelayMs}ms`} as CSSProperties}>
              <span className="transcript-check">✓</span> {fix}
            </li>
          ))}
          <li className="transcript-line transcript-more" style={{'--line-delay': `${1000 + suggestedFixes.length * lineDelayMs}ms`} as CSSProperties}>
            + 94 more
          </li>
        </ul>
        <p className="transcript-line transcript-question" style={{'--line-delay': `${1300 + suggestedFixes.length * lineDelayMs}ms`} as CSSProperties}>
          <span className="transcript-prompt">you ›</span> did any of that help a customer?
          <span className="transcript-cursor" />
        </p>
      </div>
    </div>
  );
}
