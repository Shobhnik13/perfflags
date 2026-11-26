'use client';

import {shopEventNames, type ShopEventName} from '@perfflags/experiment-contract';
import {useEffect, useRef, useState} from 'react';
import {onLCP} from 'web-vitals';

interface ProductActionsProps {
  visitorIdentity: string;
  variantKey: string;
}

const shopEventsEndpoint = '/api/shop/events';

export function ProductActions({visitorIdentity, variantKey}: ProductActionsProps) {
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const latestLargestContentfulPaintMs = useRef<number | null>(null);
  const hasReportedLargestContentfulPaint = useRef(false);

  useEffect(() => {
    const sendShopEvent = (event: ShopEventName, value?: number) =>
      fetch(shopEventsEndpoint, {method: 'POST', keepalive: true, body: JSON.stringify({identity: visitorIdentity, event, value})});

    const reportLargestContentfulPaint = async () => {
      if (hasReportedLargestContentfulPaint.current || latestLargestContentfulPaintMs.current === null) {
        return;
      }

      hasReportedLargestContentfulPaint.current = true;
      await sendShopEvent(shopEventNames.largestContentfulPaint, Math.round(latestLargestContentfulPaintMs.current));
    };

    onLCP(
      (metric) => {
        latestLargestContentfulPaintMs.current = metric.value;

        if (window.perfflagsVisit) {
          window.perfflagsVisit.largestContentfulPaintMs = metric.value;
        }
      },
      {reportAllChanges: true},
    );

    window.perfflagsVisit = {variantKey, largestContentfulPaintMs: null, finish: reportLargestContentfulPaint};

    const reportWhenHidden = () => {
      if (document.visibilityState === 'hidden') {
        void reportLargestContentfulPaint();
      }
    };

    document.addEventListener('visibilitychange', reportWhenHidden);

    return () => document.removeEventListener('visibilitychange', reportWhenHidden);
  }, [visitorIdentity, variantKey]);

  const addToCart = async () => {
    setIsAddedToCart(true);
    await fetch(shopEventsEndpoint, {method: 'POST', body: JSON.stringify({identity: visitorIdentity, event: shopEventNames.addToCart})});
  };

  return (
    <button id="add-to-cart" type="button" className="add-to-cart" onClick={addToCart} disabled={isAddedToCart}>
      {isAddedToCart ? 'Added to cart' : 'Add to cart'}
    </button>
  );
}
