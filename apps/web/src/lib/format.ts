const relativeTimeFormatter = new Intl.RelativeTimeFormat('en', {numeric: 'auto'});

const relativeTimeSteps: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

export function formatMilliseconds(milliseconds: number | null): string {
  if (milliseconds === null) {
    return '—';
  }

  return milliseconds >= 1000 ? `${(milliseconds / 1000).toFixed(2)} s` : `${Math.round(milliseconds)} ms`;
}

export function formatPercent(ratio: number, fractionDigits = 0): string {
  return `${(ratio * 100).toFixed(fractionDigits)}%`;
}

export function formatScore(score: number | null): string {
  return score === null ? '—' : String(Math.round(score * 100));
}

export function formatRelativeTime(isoTimestamp: string): string {
  const elapsedSeconds = (new Date(isoTimestamp).getTime() - Date.now()) / 1000;

  for (const [unit, secondsPerUnit] of relativeTimeSteps) {
    if (Math.abs(elapsedSeconds) >= secondsPerUnit) {
      return relativeTimeFormatter.format(Math.round(elapsedSeconds / secondsPerUnit), unit);
    }
  }

  return 'just now';
}

export function formatClockTime(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleString('en', {month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'});
}

export function describeUrlPath(targetUrl: string): string {
  const parsedUrl = new URL(targetUrl);

  return `${parsedUrl.host}${parsedUrl.pathname}`;
}
