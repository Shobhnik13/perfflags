'use client';

import type {TrafficRun} from '@perfflags/experiment-contract';
import {useRouter} from 'next/navigation';
import {useEffect, useState} from 'react';

import {requestFromBrowser} from '@/lib/perfflagsApi';

import {BoltIcon} from './icons';

interface TrafficRunPanelProps {
  planId: string;
  latestTrafficRun: TrafficRun | null;
  canSendTraffic: boolean;
}

const pollIntervalMs = 2000;
export const trafficFinishedEvent = 'perfflags-traffic-finished';

export function TrafficRunPanel({planId, latestTrafficRun, canSendTraffic}: TrafficRunPanelProps) {
  const router = useRouter();
  const [visitorCount, setVisitorCount] = useState(150);
  const [trafficRun, setTrafficRun] = useState<TrafficRun | null>(latestTrafficRun);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const trafficRunId = trafficRun?.id;
  const isRunning = trafficRun?.status === 'running';

  useEffect(() => {
    if (!trafficRunId || !isRunning) {
      return;
    }

    const pollTimer = window.setInterval(async () => {
      try {
        const {trafficRun: latestRun} = await requestFromBrowser<{trafficRun: TrafficRun}>(`/traffic-runs/${trafficRunId}`);
        setTrafficRun(latestRun);

        if (latestRun.status !== 'running') {
          window.dispatchEvent(new Event(trafficFinishedEvent));
          router.refresh();
        }
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Lost track of the traffic run');
      }
    }, pollIntervalMs);

    return () => window.clearInterval(pollTimer);
  }, [trafficRunId, isRunning, router]);

  const startTraffic = async () => {
    setErrorMessage(null);
    setIsStarting(true);

    try {
      const {trafficRun: startedRun} = await requestFromBrowser<{trafficRun: TrafficRun}>(`/plans/${planId}/traffic-runs`, {
        method: 'POST',
        body: {visitors: visitorCount},
      });
      setTrafficRun(startedRun);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not start the traffic run');
    } finally {
      setIsStarting(false);
    }
  };

  const finishedVisitors = trafficRun ? trafficRun.completedVisitors + trafficRun.failedVisitors : 0;
  const progressRatio = trafficRun ? finishedVisitors / trafficRun.requestedVisitors : 0;

  return (
    <div className="card stack">
      <div className="section-header">
        <div>
          <h3 className="card-title">Send real browser traffic</h3>
          <p className="card-text">
            Each visitor is a fresh Chromium with slow 4G and a 4× slower CPU. Flagsmith assigns its variant, and the browser reports its real LCP.
          </p>
        </div>
      </div>

      {canSendTraffic && !isRunning ? (
        <div className="action-bar">
          <label className="field">
            <span className="field-label">Visitors</span>
            <input
              className="range-input"
              type="range"
              min={30}
              max={300}
              step={30}
              value={visitorCount}
              onChange={(event) => setVisitorCount(Number(event.target.value))}
            />
            <span className="mono">{visitorCount}</span>
          </label>
          <button type="button" className="button button-primary" onClick={startTraffic} disabled={isStarting}>
            {isStarting ? <span className="spinner" /> : <BoltIcon />}
            {isStarting ? 'Launching browsers…' : 'Send traffic'}
          </button>
        </div>
      ) : null}

      {trafficRun ? (
        <div className="stack">
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={trafficRun.requestedVisitors} aria-valuenow={finishedVisitors}>
            <div
              className={`progress-fill ${isRunning ? 'progress-fill-active' : ''}`}
              style={{width: `${Math.max(progressRatio * 100, isRunning ? 3 : 0)}%`}}
            />
          </div>
          <div className="action-bar muted">
            <span className="mono">
              {trafficRun.completedVisitors}/{trafficRun.requestedVisitors} visits
            </span>
            {trafficRun.failedVisitors > 0 ? <span className="mono">{trafficRun.failedVisitors} failed</span> : null}
            <span>{isRunning ? 'Running…' : trafficRun.status === 'failed' ? `Failed: ${trafficRun.errorMessage ?? 'unknown error'}` : 'Finished'}</span>
          </div>
        </div>
      ) : null}

      {!canSendTraffic && !trafficRun ? <p className="card-text muted">Start the experiment to send traffic.</p> : null}
      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
    </div>
  );
}
