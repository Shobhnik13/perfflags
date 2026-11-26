import type {ReactNode} from 'react';

import '../brand.css';
import './marketing.css';

export default function MarketingLayout({children}: {children: ReactNode}) {
  return <div className="brand-surface marketing">{children}</div>;
}
