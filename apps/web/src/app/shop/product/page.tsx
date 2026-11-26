import {controlVariantKey, defaultHeroFlagName, heroImagePath, parseVariantValue} from '@perfflags/experiment-contract';
import {cookies} from 'next/headers';
import {preload} from 'react-dom';

import {getFlagsmith} from '@/lib/flagsmithServer';
import {createVisitorIdentity, visitorCookieName} from '@/lib/visitorIdentity';

import {ProductActions} from './ProductActions';
import './shop.css';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  searchParams: Promise<{uid?: string; flag?: string}>;
}

export default async function ProductPage({searchParams}: ProductPageProps) {
  const {uid, flag} = await searchParams;
  const cookieStore = await cookies();
  const visitorIdentity = uid ?? cookieStore.get(visitorCookieName)?.value ?? createVisitorIdentity();
  const heroFlagName = flag ?? process.env.HERO_FLAG_NAME ?? defaultHeroFlagName;

  const heroFlag = await getFlagsmith().getExperimentFlag(heroFlagName, visitorIdentity);
  const heroStrategy = parseVariantValue(typeof heroFlag.value === 'string' ? heroFlag.value : null);
  const variantKey = 'variant' in heroFlag && heroFlag.variant ? heroFlag.variant : controlVariantKey;
  const heroImageSource = heroImagePath(heroStrategy.format);

  if (heroStrategy.preload) {
    preload(heroImageSource, {as: 'image', fetchPriority: 'high'});
  }

  return (
    <div className="shop-root">
      <main className="shop">
        <header className="shop-header">
          <span className="shop-logo">Stride</span>
          <nav className="shop-nav">
            <span>Men</span>
            <span>Women</span>
            <span>Sale</span>
          </nav>
        </header>

        <section className="product">
          <img
            className="product-hero"
            src={heroImageSource}
            alt="Ember Runner trail shoe in coral red"
            width={1200}
            height={800}
            loading={heroStrategy.loading}
            fetchPriority={heroStrategy.loading === 'eager' ? 'high' : 'auto'}
            decoding="async"
          />

          <div className="product-details">
            <p className="product-eyebrow">Trail running</p>
            <h1 className="product-title">Ember Runner</h1>
            <p className="product-price">$129</p>
            <p className="product-description">
              A light, grippy trail shoe with a rock plate and a recycled knit upper. Built for muddy mornings and long descents.
            </p>
            <ProductActions visitorIdentity={visitorIdentity} variantKey={variantKey} />
          </div>
        </section>
      </main>
    </div>
  );
}
