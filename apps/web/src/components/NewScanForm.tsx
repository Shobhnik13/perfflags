'use client';

import type {Scan} from '@perfflags/experiment-contract';
import {useRouter} from 'next/navigation';
import {useState, type FormEvent} from 'react';

import {requestFromBrowser} from '@/lib/perfflagsApi';
import {dashboardRoutes} from '@/lib/routes';

import {GaugeIcon} from './icons';

interface NewScanFormProps {
  defaultTargetUrl: string;
}

export function NewScanForm({defaultTargetUrl}: NewScanFormProps) {
  const router = useRouter();
  const [targetUrl, setTargetUrl] = useState(defaultTargetUrl);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const submitScan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsScanning(true);

    try {
      const {scan} = await requestFromBrowser<{scan: Scan}>('/scans', {method: 'POST', body: {targetUrl}});
      router.push(dashboardRoutes.scan(scan.id));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'The scan failed');
      setIsScanning(false);
    }
  };

  return (
    <div>
      <form className="scan-form" onSubmit={submitScan}>
        <input
          className="text-input"
          type="url"
          required
          value={targetUrl}
          onChange={(event) => setTargetUrl(event.target.value)}
          aria-label="Page URL to scan"
        />
        <button type="submit" className="button button-primary" disabled={isScanning}>
          {isScanning ? <span className="spinner" /> : <GaugeIcon />}
          {isScanning ? 'Running Lighthouse…' : 'Scan page'}
        </button>
      </form>
      {isScanning ? <p className="pending-text">Lighthouse is loading the page on an emulated phone. This takes about 15 seconds.</p> : null}
      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
    </div>
  );
}
