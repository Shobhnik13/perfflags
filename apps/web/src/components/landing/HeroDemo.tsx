'use client';

import {useRef, useState, type CSSProperties, type PointerEvent} from 'react';

import {RefreshIcon} from '../icons';
import {AgentTranscript} from './AgentTranscript';
import {VerdictCard} from './VerdictCard';

const maximumTiltDegrees = 6;

export function HeroDemo() {
  const [replayCount, setReplayCount] = useState(0);
  const [tilt, setTilt] = useState({x: 0, y: 0});
  const demoArea = useRef<HTMLDivElement>(null);

  const tiltTowardsPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = demoArea.current?.getBoundingClientRect();

    if (!bounds || event.pointerType !== 'mouse') {
      return;
    }

    const horizontalOffset = (event.clientX - bounds.left) / bounds.width - 0.5;
    const verticalOffset = (event.clientY - bounds.top) / bounds.height - 0.5;
    setTilt({x: -verticalOffset * maximumTiltDegrees, y: horizontalOffset * maximumTiltDegrees});
  };

  return (
    <div
      ref={demoArea}
      className="hero-visual"
      onPointerMove={tiltTowardsPointer}
      onPointerLeave={() => setTilt({x: 0, y: 0})}
      style={{'--tilt-x': `${tilt.x}deg`, '--tilt-y': `${tilt.y}deg`} as CSSProperties}
    >
      <div key={replayCount} className="hero-demo-frame">
        <AgentTranscript />
        <VerdictCard />
      </div>
      <button type="button" className="replay-button" onClick={() => setReplayCount((count) => count + 1)}>
        <RefreshIcon size={13} /> Replay
      </button>
    </div>
  );
}
