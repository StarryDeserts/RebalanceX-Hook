'use client';

import { useCallback, useState } from 'react';
import HeroColumn from './hero-column';
import SwapLab from './swap-lab';
import HookStateCard from './hook-state-card';

export default function FoldSection() {
  const [refreshKey, setRefreshKey] = useState(0);
  const handleSwapConfirmed = useCallback(() => setRefreshKey((k) => k + 1), []);

  return (
    <section className="container fold">
      <div className="fold-grid">
        <HeroColumn />
        <SwapLab onSwapConfirmed={handleSwapConfirmed} />
        <HookStateCard refreshKey={refreshKey} />
      </div>
    </section>
  );
}
