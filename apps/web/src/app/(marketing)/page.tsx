import Link from 'next/link';
import type {CSSProperties} from 'react';

import {ArrowRightIcon} from '@/components/icons';
import {HeroDemo} from '@/components/landing/HeroDemo';
import {ScrollReveal} from '@/components/landing/ScrollReveal';
import {SpotlightGrid} from '@/components/landing/SpotlightGrid';
import {ThemeToggle} from '@/components/ThemeToggle';
import {demoExperimentArms, demoExperimentFootnote} from '@/lib/demoExperiment';
import {formatPercent} from '@/lib/format';
import {dashboardRoutes} from '@/lib/routes';

const workflowSteps = [
  {
    label: '01 · Scan',
    title: 'Lighthouse finds what is slowing the page',
    body: 'Run a scan on any URL. Lighthouse 13 insights become plain findings: a heavy hero image, a lazy-loaded LCP element, a missing priority hint.',
  },
  {
    label: '02 · Plan',
    title: 'An agent turns findings into variants',
    body: 'Claude proposes a hypothesis and up to two variants to test against your current page. Code rejects any variant the findings do not justify.',
  },
  {
    label: '03 · Measure',
    title: 'Real browsers, real load times',
    body: 'Flagsmith splits visitors by identity. Each visit is a real Chromium on throttled 4G, reporting its real Largest Contentful Paint and whether it reached the cart.',
  },
  {
    label: '04 · Ship',
    title: 'Ship what users feel. Skip the rest.',
    body: "Flagsmith's Bayesian engine calls the winner. You approve, and the winner rolls out on the same flag. Losing fixes never reach production.",
  },
];

const problemPoints = [
  {title: 'Agents suggest everything', body: 'Ask for "faster" and you get dozens of plausible fixes, all applied at once, none isolated.'},
  {title: 'Scores measure a lab', body: 'A Lighthouse score is one simulated load. It cannot tell you whether a real shopper stayed or left.'},
  {title: 'Nobody runs the experiment', body: 'Setting up flags, metrics and a fair split for every fix takes longer than writing the fix. So nobody does.'},
];

const flagsmithFeatures = [
  {name: 'Multivariate flags', detail: 'One flag per experiment, one keyed variant per fix.'},
  {name: 'Experiment metrics', detail: 'lcp as a mean, lower is better. add_to_cart as an occurrence, higher is better.'},
  {name: 'Identity targeting', detail: 'Each visitor keeps the variant they first saw. Exposures are recorded on the server.'},
  {name: 'Bayesian results', detail: 'Lift, credible interval and chance to win for every variant and metric.'},
  {name: 'Same-flag rollout', detail: 'Completing the experiment ships the winner on the flag you already have.'},
  {name: 'CLI and API', detail: 'The agent provisions everything through the Flagsmith CLI. A person approves each step.'},
];

export default function LandingPage() {
  const controlArm = demoExperimentArms.find((arm) => arm.verdict === 'baseline');
  const shippedArm = demoExperimentArms.find((arm) => arm.verdict === 'ship');
  const slowestLoadSeconds = Math.max(...demoExperimentArms.map((arm) => arm.meanLargestContentfulPaintSeconds));

  return (
    <>
      <header className="marketing-nav">
        <div className="marketing-container marketing-nav-inner">
          <Link href="/" className="logo">
            <span className="logo-mark" />
            perfflags
          </Link>
          <nav className="marketing-links" aria-label="Sections">
            <a href="#how-it-works">How it works</a>
            <a href="#proof">Proof</a>
            <a href="#flagsmith">Flagsmith</a>
          </nav>
          <div className="marketing-nav-actions">
            <ThemeToggle />
            <Link href={dashboardRoutes.home} className="button button-primary">
              Open dashboard <ArrowRightIcon size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="marketing-container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow reveal">Performance experiments · built on Flagsmith</p>
              <h1 className="hero-title reveal" style={{'--stagger': '80ms'} as CSSProperties}>
                Your agent shipped 100 speed fixes. <span className="marker">Which ones did users feel?</span>
              </h1>
              <p className="hero-subtitle reveal" style={{'--stagger': '160ms'} as CSSProperties}>
                PerfFlags turns every performance fix into a Flagsmith experiment, measures real load times in real browsers, and ships only the fixes that make
                the experience better. The rest never reach production.
              </p>
              <div className="hero-actions reveal" style={{'--stagger': '240ms'} as CSSProperties}>
                <Link href={dashboardRoutes.home} className="button button-primary button-large">
                  Test your first fix <ArrowRightIcon size={16} />
                </Link>
                <a href="#proof" className="button button-secondary button-large">
                  See a real result
                </a>
              </div>
              <dl className="hero-facts reveal" style={{'--stagger': '320ms'} as CSSProperties}>
                <div>
                  <dt>Measured on</dt>
                  <dd>real Chromium, throttled 4G</dd>
                </div>
                <div>
                  <dt>Decided by</dt>
                  <dd>Flagsmith Bayesian engine</dd>
                </div>
                <div>
                  <dt>Shipped by</dt>
                  <dd>a person, never the agent</dd>
                </div>
              </dl>
            </div>
            <HeroDemo />
          </div>
        </section>

        <section className="marketing-section problem">
          <div className="marketing-container">
            <p className="eyebrow">The problem</p>
            <h2 className="section-statement">
              Lighthouse went from 62 to 94. <em>Conversion didn&apos;t move.</em> Nobody knows which fix did what.
            </h2>
            <ScrollReveal className="problem-grid">
              {problemPoints.map((point, pointIndex) => (
                <div key={point.title} className="problem-point">
                  <span className="problem-index">0{pointIndex + 1}</span>
                  <h3>{point.title}</h3>
                  <p>{point.body}</p>
                </div>
              ))}
            </ScrollReveal>
          </div>
        </section>

        <section className="marketing-section" id="how-it-works">
          <div className="marketing-container">
            <p className="eyebrow">How it works</p>
            <h2 className="section-title">
              From <em>&ldquo;make it faster&rdquo;</em> to a fix you can prove, in four steps.
            </h2>
            <ScrollReveal>
              <ol className="workflow">
                {workflowSteps.map((step) => (
                  <li key={step.label} className="workflow-step">
                    <span className="workflow-label">{step.label}</span>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </li>
                ))}
              </ol>
            </ScrollReveal>
          </div>
        </section>

        <section className="marketing-section proof" id="proof">
          <div className="marketing-container proof-grid">
            <div>
              <p className="eyebrow">A real result</p>
              <h2 className="section-title">
                Two fixes the agent was sure about. <em>One of them did nothing.</em>
              </h2>
              <p className="section-body">
                Removing <code>loading=&quot;lazy&quot;</code> is the textbook fix for a slow hero. On a 2.3 MB image it changed nothing: the download was the
                bottleneck. AVIF plus eager loading and a preload cut the load from {controlArm?.meanLargestContentfulPaintSeconds.toFixed(1)} s to{' '}
                {shippedArm?.meanLargestContentfulPaintSeconds.toFixed(1)} s, and shoppers reached the cart{' '}
                {controlArm && shippedArm ? Math.round(shippedArm.addToCartRate / controlArm.addToCartRate) : '—'}× as often.
              </p>
              <p className="footnote">{demoExperimentFootnote}</p>
            </div>
            <ScrollReveal>
              <div className="proof-chart" role="img" aria-label="Mean Largest Contentful Paint per variant">
                <div className="proof-chart-header">
                  <span>Largest Contentful Paint · mean</span>
                  <span>lower is better</span>
                </div>
                {demoExperimentArms.map((arm, armIndex) => (
                  <div key={arm.key} className="proof-row" style={{'--arm-color': arm.colorVariable, '--stagger': `${armIndex * 120}ms`} as CSSProperties}>
                    <span className="proof-label">
                      <span className="swatch" />
                      {arm.label}
                    </span>
                    <span className="proof-track">
                      <span className="proof-bar" style={{width: `${(arm.meanLargestContentfulPaintSeconds / slowestLoadSeconds) * 100}%`}} />
                    </span>
                    <span className="proof-value">{arm.meanLargestContentfulPaintSeconds.toFixed(2)} s</span>
                  </div>
                ))}
                <div className="proof-stats">
                  {demoExperimentArms.map((arm) => (
                    <div key={arm.key} className="proof-stat" style={{'--arm-color': arm.colorVariable} as CSSProperties}>
                      <span className="proof-stat-label">
                        <span className="swatch" />
                        {arm.label}
                      </span>
                      <span className="proof-stat-value">{formatPercent(arm.addToCartRate, 1)}</span>
                      <span className="proof-stat-caption">
                        added to cart
                        {arm.cartChanceToWin === null ? '' : ` · ${formatPercent(arm.cartChanceToWin, 0)} chance to win`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section className="marketing-section">
          <div className="marketing-container control-grid">
            <div>
              <p className="eyebrow">You stay in charge</p>
              <h2 className="section-title">
                The agent proposes. <em>A person approves.</em>
              </h2>
              <p className="section-body">
                Nothing changes in Flagsmith until someone with a name says yes: to create the experiment, to start it, and to ship the winner. Every decision
                lands in a log you can show an auditor.
              </p>
            </div>
            <ScrollReveal>
              <ol className="decision-log" aria-label="Example decision log">
                <li>
                  <span className="decision-time">03:43</span>
                  <span>
                    <strong>shobhnik</strong> approved the plan · flag, variants, metrics created
                  </span>
                </li>
                <li>
                  <span className="decision-time">03:44</span>
                  <span>
                    <strong>shobhnik</strong> started the experiment
                  </span>
                </li>
                <li>
                  <span className="decision-time">04:06</span>
                  <span>Flagsmith: AVIF + eager + preload, 100% chance to win on LCP</span>
                </li>
                <li className="decision-pending">
                  <span className="decision-time">next</span>
                  <span>waiting for a person to ship the winner</span>
                </li>
              </ol>
            </ScrollReveal>
          </div>
        </section>

        <section className="marketing-section" id="flagsmith">
          <div className="marketing-container">
            <p className="eyebrow">Built on Flagsmith</p>
            <h2 className="section-title">
              Every experiment is a real Flagsmith experiment. <em>Nothing is mocked.</em>
            </h2>
            <ScrollReveal>
              <SpotlightGrid className="feature-grid" itemSelector=".feature">
                {flagsmithFeatures.map((feature) => (
                  <div key={feature.name} className="feature">
                    <h3>{feature.name}</h3>
                    <p>{feature.detail}</p>
                  </div>
                ))}
              </SpotlightGrid>
            </ScrollReveal>
          </div>
        </section>

        <section className="final-cta">
          <div className="marketing-container final-cta-inner">
            <h2>
              Stop shipping fixes <em>on faith.</em>
            </h2>
            <p>Scan a page, let the agent plan the test, and find out what your users actually feel.</p>
            <Link href={dashboardRoutes.home} className="button button-primary button-large">
              Open the dashboard <ArrowRightIcon size={16} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="marketing-footer">
        <div className="marketing-container marketing-footer-inner">
          <span className="logo">
            <span className="logo-mark" />
            perfflags
          </span>
          <span>Built for Toggle Wars, the Flagsmith Experimentation hackathon.</span>
        </div>
      </footer>
    </>
  );
}
