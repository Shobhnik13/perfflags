'use client';

import type {ExperimentResults, PlanStatus} from '@perfflags/experiment-contract';
import {useCallback, useEffect, useState} from 'react';

import {formatClockTime} from '@/lib/format';
import {requestFromBrowser} from '@/lib/perfflagsApi';
import type {VariantPresentation} from '@/lib/variantPresentation';

import {ActionButton} from './ActionButton';
import {CountUp} from './CountUp';
import {ExternalLinkIcon, RefreshIcon} from './icons';
import {StatTile} from './StatTile';
import {trafficFinishedEvent} from './TrafficRunPanel';
import {VariantBarChart, type BarChartRow} from './VariantBarChart';
import {VerdictTable} from './VerdictTable';

interface ResultsPanelProps {
  planId: string;
  status: PlanStatus;
  variants: VariantPresentation[];
  winningVariantKey: string | null;
}

const refreshCooldownMs = 5 * 60 * 1000;

export function ResultsPanel({planId, status, variants, winningVariantKey}: ResultsPanelProps) {
  const [results, setResults] = useState<ExperimentResults | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshAt, setLastRefreshAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const loadResults = useCallback(async () => {
    try {
      const {results: latestResults} = await requestFromBrowser<{results: ExperimentResults}>(`/plans/${planId}/results`);
      setResults(latestResults);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not load results');
    }
  }, [planId]);

  useEffect(() => {
    void loadResults();
    window.addEventListener(trafficFinishedEvent, loadResults);
    const clockTimer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => {
      window.removeEventListener(trafficFinishedEvent, loadResults);
      window.clearInterval(clockTimer);
    };
  }, [loadResults]);

  const refreshFlagsmithResults = async () => {
    setIsRefreshing(true);

    try {
      const {results: refreshedResults} = await requestFromBrowser<{results: ExperimentResults}>(`/plans/${planId}/results/refresh`, {method: 'POST'});
      setResults(refreshedResults);
      setLastRefreshAt(Date.now());
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Flagsmith refused the refresh');
    } finally {
      setIsRefreshing(false);
    }
  };

  const measuredByKey = new Map(results?.measuredVisits.map((summary) => [summary.variantKey, summary]) ?? []);
  const measuredVariants = variants.filter((variant) => measuredByKey.has(variant.key));
  const toChartRows = (selectValue: (variantKey: string) => number): BarChartRow[] =>
    measuredVariants.map((variant) => ({
      key: variant.key,
      label: variant.label,
      colorVariable: variant.colorVariable,
      value: selectValue(variant.key),
      visitors: measuredByKey.get(variant.key)?.visitors ?? 0,
    }));

  const lcpRows = toChartRows((variantKey) => measuredByKey.get(variantKey)?.averageLargestContentfulPaintMs ?? 0);
  const cartRows = toChartRows((variantKey) => measuredByKey.get(variantKey)?.addToCartRate ?? 0);
  const totalVisitors = results?.measuredVisits.reduce((total, summary) => total + summary.visitors, 0) ?? 0;
  const controlSummary = measuredByKey.get('control');
  const fastestVariant = [...lcpRows].sort((left, right) => left.value - right.value)[0];
  const fastestImprovement = controlSummary && fastestVariant ? 1 - fastestVariant.value / controlSummary.averageLargestContentfulPaintMs : null;
  const cooldownRemainingMs = lastRefreshAt === null ? 0 : Math.max(refreshCooldownMs - (now - lastRefreshAt), 0);

  return (
    <div className="stack">
      <div className="grid-three">
        <StatTile label="Visitors measured" value={<CountUp value={totalVisitors} unit="integer" />} caption="Real Chromium visits" />
        <StatTile
          label="Fastest variant"
          value={fastestVariant ? <CountUp value={fastestVariant.value} unit="milliseconds" /> : '—'}
          caption={fastestVariant ? fastestVariant.label : 'Waiting for visits'}
          revealDelayMs={70}
        />
        <StatTile
          label="LCP change vs control"
          value={fastestImprovement === null ? '—' : <CountUp value={fastestImprovement} unit="percent" />}
          caption={fastestImprovement === null ? 'Needs control and variant visits' : fastestImprovement > 0 ? 'faster than control' : 'slower than control'}
          revealDelayMs={140}
        />
      </div>

      {measuredVariants.length > 0 ? (
        <div className="grid-two">
          <div className="card stack">
            <div className="section-header">
              <h3 className="card-title">Largest Contentful Paint</h3>
              <span className="section-note">mean · lower is better</span>
            </div>
            <VariantBarChart rows={lcpRows} unit="milliseconds" ariaLabel="Mean Largest Contentful Paint per variant" />
          </div>
          <div className="card stack">
            <div className="section-header">
              <h3 className="card-title">Added to cart</h3>
              <span className="section-note">share of visitors · higher is better</span>
            </div>
            <VariantBarChart rows={cartRows} unit="percent" ariaLabel="Add to cart rate per variant" />
          </div>
        </div>
      ) : (
        <div className="empty-state">No visits yet. Send traffic to see each variant&apos;s real load time.</div>
      )}

      <div className="card stack">
        <div className="section-header">
          <div>
            <h3 className="card-title">Flagsmith verdict</h3>
            <p className="card-text">
              Flagsmith joins exposures and conversions per identity and runs its Bayesian engine. Results can be refreshed once every 5 minutes.
            </p>
          </div>
          <div className="action-bar">
            {results ? (
              <a className="link" href={results.experimentUrl} target="_blank" rel="noreferrer">
                Open in Flagsmith <ExternalLinkIcon size={14} />
              </a>
            ) : null}
            <button type="button" className="button button-secondary" onClick={refreshFlagsmithResults} disabled={isRefreshing || cooldownRemainingMs > 0}>
              {isRefreshing ? <span className="spinner" /> : <RefreshIcon />}
              {cooldownRemainingMs > 0 ? `Refresh in ${Math.ceil(cooldownRemainingMs / 60000)} min` : 'Refresh results'}
            </button>
          </div>
        </div>
        {results?.verdict ? (
          <div className="stack">
            <p className="card-text muted">
              As of {results.verdict.asOf ? formatClockTime(results.verdict.asOf) : 'unknown'} · {results.verdict.isFinal ? 'final' : 'still collecting'}
              {results.verdict.sampleRatioMismatchPValue !== null && results.verdict.sampleRatioMismatchPValue < 0.01
                ? ' · sample ratio mismatch detected'
                : ''}
            </p>
            {results.verdict.metrics.map((metric) => (
              <VerdictTable key={metric.metricId} metric={metric} variants={variants} />
            ))}
          </div>
        ) : results?.flagsmithError ? (
          <p className="error-text">Flagsmith did not answer: {results.flagsmithError}. Your own measurements above are still current.</p>
        ) : (
          <p className="card-text muted">Flagsmith has not computed results yet. Send traffic, wait about a minute, then refresh.</p>
        )}
        <details className="json-details">
          <summary>Raw response from the Flagsmith API</summary>
          <pre>{JSON.stringify(results?.flagsmithResults ?? null, null, 2)}</pre>
        </details>
        {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
      </div>

      {status === 'running' ? (
        <div className="card stack">
          <h3 className="card-title">Ship a winner</h3>
          <p className="card-text">Ends the experiment and rolls the chosen variant out on the same flag. This needs your approval.</p>
          <div className="action-bar">
            {variants.map((variant) => (
              <ActionButton
                key={variant.key}
                apiPath={`/plans/${planId}/ship`}
                label={`Ship ${variant.label}`}
                pendingLabel="Shipping…"
                variant={variant.key === fastestVariant?.key ? 'primary' : 'secondary'}
                requiresApprover
                extraBody={{winningVariantKey: variant.key}}
              />
            ))}
          </div>
        </div>
      ) : null}

      {status === 'shipped' && winningVariantKey ? (
        <div className="card">
          <h3 className="card-title">Shipped</h3>
          <p className="card-text">
            <strong>{variants.find((variant) => variant.key === winningVariantKey)?.label ?? winningVariantKey}</strong> is now served to everyone through{' '}
            <span className="mono">Flagsmith</span>.
          </p>
        </div>
      ) : null}
    </div>
  );
}
