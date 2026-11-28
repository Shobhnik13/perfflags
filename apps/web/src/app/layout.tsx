import type {Metadata} from 'next';
import {Geist, Geist_Mono, Instrument_Serif} from 'next/font/google';
import {cookies} from 'next/headers';
import type {ReactNode} from 'react';

import {parseTheme, themeCookieName} from '@/lib/theme';

import './globals.css';

const geistSans = Geist({subsets: ['latin'], variable: '--font-sans'});
const geistMono = Geist_Mono({subsets: ['latin'], variable: '--font-mono'});
const instrumentSerif = Instrument_Serif({subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-display'});

export const metadata: Metadata = {
  title: 'PerfFlags — find out which flagged fixes help users',
  description:
    'Developers and agents ship fixes behind feature flags. PerfFlags tests them as Flagsmith experiments on real browsers and turns on only the ones users feel.',
};

export default async function RootLayout({children}: {children: ReactNode}) {
  const chosenTheme = parseTheme((await cookies()).get(themeCookieName)?.value);

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`} data-theme={chosenTheme ?? undefined}>
      <body>{children}</body>
    </html>
  );
}
