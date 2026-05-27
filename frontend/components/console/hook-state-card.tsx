'use client';

import { useEffect } from 'react';
import { useFlowState, usePreviewFee } from '@/lib/hooks';
import { feeToPercent, formatScore, computeFee, scoreToValueClass } from '@/lib/fee-utils';
import { ADDRESSES, POOL_ID, truncateAddress } from '@/lib/contracts';
import Meter from '../meter';
import ModePill from '../mode-pill';
import { Copy } from '../icons';

interface HookStateCardProps {
  refreshKey?: number;
}

export default function HookStateCard({ refreshKey = 0 }: HookStateCardProps) {
  const { flowScore, lastBlock, isLive, refresh } = useFlowState();
  const sameFee = usePreviewFee(true, -100000000000000n, refreshKey);
  const rebalFee = usePreviewFee(false, -100000000000000n, refreshKey);

  useEffect(() => {
    if (refreshKey > 0) refresh();
  }, [refreshKey, refresh]);

  const currentFee = computeFee(flowScore, true);
  const blockDisplay = isLive ? `#${lastBlock.toLocaleString()}` : '#31,409,654';
  const valueClass = scoreToValueClass(flowScore);

  const currentFeeBreakdown =
    currentFee === 3000
      ? 'base fee'
      : currentFee > 3000
        ? `base 0.30% + adj ${feeToPercent(currentFee - 3000)}`
        : `base 0.30% − disc ${feeToPercent(3000 - currentFee)}`;

  return (
    <div className="card card-pad hook-card">
      <div className="card-head">
        <div>
          <div className="card-title">Hook State</div>
          <div className="card-sub">RebalanceXHook.previewFee</div>
        </div>
        <span className="badge" style={{ height: 24, fontSize: 11, padding: '0 9px' }}>
          <span className="dot" style={{ background: 'var(--success)', width: 6, height: 6 }} />
          {blockDisplay}
        </span>
      </div>

      <div className="flow-anchor">
        <div className="flow-label">flowScore</div>
        <div className={`flow-value num ${valueClass}`}>{formatScore(flowScore)}</div>
        <div className="flow-mode">
          <ModePill score={flowScore} />
        </div>

        <Meter score={flowScore} />
      </div>

      <div className="fee-grid">
        <div className="fee-cell-card current">
          <div className="l">Current fee state</div>
          <div className="v num">{feeToPercent(currentFee)}</div>
          <div className="d">{currentFeeBreakdown}</div>
        </div>
        <div className="fee-cell-card">
          <div className="l">Estimated next swap</div>
          <div className="v num delta-up">{feeToPercent(sameFee.fee)}</div>
          <div className="d">if same-side continues</div>
        </div>
      </div>

      <div className="fee-next">
        <div className="fee-next-cell same">
          <span>Same-side next</span>
          <b className="num">{feeToPercent(sameFee.fee)} ↑</b>
        </div>
        <div className="fee-next-cell rebal">
          <span>Rebalance next</span>
          <b className="num">{feeToPercent(rebalFee.fee)} ↓</b>
        </div>
      </div>

      <div className="hook-foot">
        <div>
          <div>Pool</div>
          <div className="v">
            {truncateAddress(POOL_ID)}
            <button
              className="icon-btn"
              title="Copy"
              style={{ width: 18, height: 18 }}
              onClick={() => navigator.clipboard.writeText(POOL_ID)}
            >
              <Copy className="ic-sm" />
            </button>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div>Hook</div>
          <div className="v">
            {truncateAddress(ADDRESSES.rebalanceXHook)}
            <button
              className="icon-btn"
              title="Copy"
              style={{ width: 18, height: 18 }}
              onClick={() => navigator.clipboard.writeText(ADDRESSES.rebalanceXHook)}
            >
              <Copy className="ic-sm" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
