import { DEMO_SWAPS } from '@/lib/demo-data';
import { feeToPercent, formatScore } from '@/lib/fee-utils';
import { explorerTx, truncateHash } from '@/lib/contracts';
import { ArrowRight, ArrowRightReverse, ExternalLink } from '../icons';

export default function EventTimeline() {
  return (
    <section className="container section" id="proof">
      <div className="section-head">
        <div>
          <div className="section-title">Proof · FlowStateUpdated events</div>
          <div className="section-sub">
            Most recent swaps emitted by the Hook on X Layer Testnet
          </div>
        </div>
        <a
          className="btn btn-ghost"
          href={explorerTx(DEMO_SWAPS[0].txHash)}
          target="_blank"
          rel="noopener noreferrer"
          style={{ height: 30, fontSize: 12 }}
        >
          View all on OKLink
          <ExternalLink />
        </a>
      </div>

      <div className="card tl-card">
        <div className="tl-row tl-head" style={{ borderTop: 'none' }}>
          <span />
          <span>Direction</span>
          <span>flowScore</span>
          <span>Fee applied</span>
          <span>Tx</span>
          <span style={{ textAlign: 'right' }}>Link</span>
        </div>

        {DEMO_SWAPS.map((swap) => (
          <div
            key={swap.index}
            className={`tl-row${swap.direction === 'rebal' ? ' tl-rebal-row' : ''}`}
          >
            <span className={`tl-dot${swap.direction === 'rebal' ? ' green' : ''}`} />
            <span className={`tl-dir ${swap.direction}`}>
              {swap.direction === 'same' ? (
                <ArrowRight className="ic-sm" />
              ) : (
                <ArrowRightReverse />
              )}
              {swap.label}
            </span>
            <span>
              <span
                className="delta-pill"
                style={
                  swap.direction === 'rebal'
                    ? { background: 'var(--success-soft)', color: '#137A3D' }
                    : undefined
                }
              >
                {formatScore(swap.scoreBefore)} → {formatScore(swap.scoreAfter)}
              </span>
            </span>
            <span
              className="fee-num"
              style={{
                color:
                  swap.direction === 'rebal'
                    ? '#137A3D'
                    : swap.fee > 3000
                      ? '#B7791F'
                      : undefined,
              }}
            >
              {feeToPercent(swap.fee)}
            </span>
            <a
              className="tx-link"
              href={explorerTx(swap.txHash)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {truncateHash(swap.txHash)}
            </a>
            <span style={{ textAlign: 'right' }}>
              <a
                className="icon-btn"
                href={explorerTx(swap.txHash)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-grid' }}
              >
                <ExternalLink />
              </a>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
