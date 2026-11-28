'use client';

import {useRef, useState} from 'react';

import {buildOnboardingPrompt, type CodingAgent} from '@/lib/onboardingPrompt';

import {CheckIcon, TerminalIcon} from '../icons';

const agentTabs: {agent: CodingAgent; label: string; command: string}[] = [
  {agent: 'claude-code', label: 'Claude Code', command: 'claude'},
  {agent: 'codex', label: 'Codex', command: 'codex'},
];

const copiedResetMs = 1800;

export function OnboardAgentButton() {
  const dialogElement = useRef<HTMLDialogElement>(null);
  const [selectedAgent, setSelectedAgent] = useState<CodingAgent>('claude-code');
  const [hasCopied, setHasCopied] = useState(false);

  const selectedTab = agentTabs.find((tab) => tab.agent === selectedAgent) ?? agentTabs[0];
  const onboardingPrompt = buildOnboardingPrompt(selectedAgent);

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(onboardingPrompt);
    setHasCopied(true);
    window.setTimeout(() => setHasCopied(false), copiedResetMs);
  };

  return (
    <>
      <button type="button" className="button button-secondary button-large" onClick={() => dialogElement.current?.showModal()}>
        <TerminalIcon size={16} /> Onboard your agent
      </button>

      <dialog
        ref={dialogElement}
        className="onboard-dialog"
        aria-labelledby="onboard-title"
        onClick={(event) => {
          if (event.target === dialogElement.current) {
            dialogElement.current.close();
          }
        }}
      >
        <div className="onboard-panel">
          <div className="onboard-header">
            <div>
              <p className="eyebrow">Run it locally</p>
              <h2 id="onboard-title" className="onboard-title">
                Let your coding agent set up PerfFlags
              </h2>
            </div>
            <button type="button" className="theme-toggle" aria-label="Close" onClick={() => dialogElement.current?.close()}>
              ✕
            </button>
          </div>

          <div className="onboard-tabs" role="tablist" aria-label="Coding agent">
            {agentTabs.map((tab) => (
              <button
                key={tab.agent}
                type="button"
                role="tab"
                aria-selected={tab.agent === selectedAgent}
                className={`onboard-tab ${tab.agent === selectedAgent ? 'onboard-tab-active' : ''}`}
                onClick={() => {
                  setSelectedAgent(tab.agent);
                  setHasCopied(false);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <ol className="onboard-steps">
            <li>
              Open a terminal in an empty folder and run <code>{selectedTab?.command}</code>.
            </li>
            <li>Paste the prompt below. It installs everything, connects Flagsmith, asks you for the keys it needs, and starts the app.</li>
          </ol>

          <div className="onboard-prompt">
            <button type="button" className={`button button-primary onboard-copy ${hasCopied ? 'onboard-copied' : ''}`} onClick={copyPrompt}>
              {hasCopied ? (
                <>
                  <CheckIcon size={15} /> Copied
                </>
              ) : (
                'Copy prompt'
              )}
            </button>
            <pre>{onboardingPrompt}</pre>
          </div>

          <p className="onboard-keys">
            You will need: a Flagsmith account with Experimentation, a Postgres URL (Neon works) and an Anthropic API key. The agent asks for them at the end
            and keeps them in a git-ignored <code>.env</code>.
          </p>
        </div>
      </dialog>
    </>
  );
}
