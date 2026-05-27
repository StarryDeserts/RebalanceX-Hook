'use client';

import { useState, useMemo } from 'react';
import { parseEther } from 'viem';
import { usePreviewFee } from '@/lib/hooks';
import { feeToPercent, formatScore, scoreToMode } from '@/lib/fee-utils';
import { Info, Spinner } from '../icons';

export default function SwapLab() {
  const [amountStr, setAmountStr] = useState('0.0001');
  const [zeroForOne, setZeroForOne] = useState(true);

  const amount = useMemo(() => {
    try {
      const parsed = parseEther(amountStr || '0');
      return -parsed;
    } catch {
      return -100000000000000n;
    }
  }, [amountStr]);

  const preview = usePreviewFee(zeroForOne, amount);

  const feeColor = zeroForOne ? 'delta-up' : 'delta-down';
  const feeArrow = zeroForOne ? '↑' : '↓';
  const projMode = scoreToMode(preview.projectedScore);
  const projModeColor = preview.projectedScore > 0 ? '#B7791F' : preview.projectedScore < 0 ? '#137A3D' : 'var(--text-2)';

  return (
    <div className="card card-pad">
      <div className="card-head">
        <div>
          <div className="card-title">Swap Lab</div>
          <div className="card-sub">demo controller for the Hook</div>
        </div>
        <span className="badge" style={{ height: 24, fontSize: 11, padding: '0 9px' }}>
          <Spinner />
          Demo mode
        </span>
      </div>

      <div className="pair-display">
        <div className="pair-tokens">
          <span className="token-icon icon-a">B</span>
          <span className="token-icon icon-b stack">A</span>
          <span style={{ marginLeft: 4 }}>rX-B / rX-A</span>
        </div>
        <span className="pair-label">Fixed pair</span>
      </div>

      <div className="amount-row">
        <input
          className="amount-input num"
          value={amountStr}
          onChange={(e) => setAmountStr(e.target.value)}
          placeholder="0.0001"
        />
        <div className="amount-side">
          rX-B
          <b>exactIn</b>
        </div>
      </div>

      <div className="seg-label">Demo action</div>
      <div className="seg">
        <button
          className={`seg-btn${zeroForOne ? ' active' : ''}`}
          onClick={() => setZeroForOne(true)}
        >
          <span className="dot-mini dot-w" />
          Add same-side pressure
        </button>
        <button
          className={`seg-btn${!zeroForOne ? ' active' : ''}`}
          onClick={() => setZeroForOne(false)}
        >
          <span className="dot-mini dot-g" />
          Rebalance the pool
        </button>
      </div>

      <div className="preview">
        <div className="preview-row">
          <span className="k">Estimated fee for this swap</span>
          <span className={`v num ${feeColor}`}>
            {feeToPercent(preview.fee)} {feeArrow}
          </span>
        </div>
        <div className="preview-row">
          <span className="k">flowScore after swap</span>
          <span className="v num">
            {formatScore(preview.currentScore)} →{' '}
            <span className={feeColor}>{formatScore(preview.projectedScore)}</span>
          </span>
        </div>
        <div className="preview-row">
          <span className="k">Pool mode after swap</span>
          <span className="v" style={{ color: projModeColor }}>
            {projMode}
          </span>
        </div>
      </div>

      <button
        className="btn btn-primary btn-lg"
        disabled
        style={{ opacity: 0.5, cursor: 'default' }}
        title="Coming in Round 4"
      >
        Execute Demo Swap
      </button>

      <div className="footnote">
        <Info />
        Testnet mock tokens — no real value
      </div>
    </div>
  );
}
