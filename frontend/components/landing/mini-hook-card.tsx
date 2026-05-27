'use client';

import { useFlowState, usePreviewFee } from '@/lib/hooks';
import { feeToPercent, formatScore, computeFee } from '@/lib/fee-utils';
import Meter from '../meter';
import ModePill from '../mode-pill';

export default function MiniHookCard() {
  const { flowScore, lastBlock, isLive } = useFlowState();
  const sameFee = usePreviewFee(true);
  const rebalFee = usePreviewFee(false);

  const currentFee = computeFee(flowScore, true);
  const currentFeeFormatted = feeToPercent(currentFee);

  const blockDisplay = isLive ? `#${lastBlock.toLocaleString()}` : '#31,409,654';

  return (
    <div className="mini-card">
      <span className="float-tag">
        <span className="dot" />
        {isLive ? 'Live' : 'Cached'} preview · Hook State
      </span>

      <div className="mini-head">
        <div>
          <div className="mini-title">rX-B / rX-A</div>
          <div className="mini-sub">RebalanceXHook.previewFee</div>
        </div>
        <span className="badge" style={{ height: 24, fontSize: 11, padding: '0 9px' }}>
          <span className="dot" style={{ background: 'var(--success)', width: 6, height: 6 }} />
          {blockDisplay}
        </span>
      </div>

      <div className="mini-flow-label">flowScore</div>
      <div className="mini-flow-value num">{formatScore(flowScore)}</div>
      <div className="mini-flow-mode">
        <ModePill score={flowScore} />
      </div>

      <Meter score={flowScore} />

      <div className="mini-fee">
        <div>
          <div className="l">Current fee state</div>
          <div className="mini-fee-sub">
            {currentFee === 3000
              ? 'base'
              : currentFee > 3000
                ? `base 0.30% + adj ${feeToPercent(currentFee - 3000)}`
                : `base 0.30% − disc ${feeToPercent(3000 - currentFee)}`}
          </div>
        </div>
        <div className="v num">{currentFeeFormatted}</div>
      </div>

      <div className="mini-next">
        <div className="mini-next-cell same">
          <span>Same-side next</span>
          <b className="num">{feeToPercent(sameFee.fee)} ↑</b>
        </div>
        <div className="mini-next-cell rebal">
          <span>Rebalance next</span>
          <b className="num">{feeToPercent(rebalFee.fee)} ↓</b>
        </div>
      </div>
    </div>
  );
}
