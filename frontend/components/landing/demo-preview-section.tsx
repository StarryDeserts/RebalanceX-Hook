import Link from 'next/link';
import { DEMO_SWAPS } from '@/lib/demo-data';
import { feeToPercent, formatScore } from '@/lib/fee-utils';
import { ArrowRight, ArrowRightReverse } from '../icons';

export default function DemoPreviewSection() {
  return (
    <section className="container section" id="demo">
      <div className="section-head">
        <div className="section-eyebrow">Demo story</div>
        <h2 className="section-title-lg">Three crowded swaps, one rebalance.</h2>
        <p className="section-desc">
          The intended hackathon demo flow. Every step is a real onchain
          transaction emitting a{' '}
          <code style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>FlowStateUpdated</code> event.
        </p>
      </div>

      <div className="demo-card">
        <div className="demo-head">
          <div>
            <div className="demo-title">Intended flow · rX-B → rX-A</div>
            <div className="demo-sub">Reproducible from the Demo Console in under 60 seconds</div>
          </div>
          <Link className="btn btn-ghost" href="/console" style={{ height: 32, fontSize: '12.5px' }}>
            Open in Console
            <ArrowRight className="ic-sm" />
          </Link>
        </div>

        {DEMO_SWAPS.map((swap) => (
          <div
            key={swap.index}
            className={`demo-row${swap.direction === 'rebal' ? ' rebal-row' : ''}`}
          >
            <span className={`demo-dot${swap.direction === 'rebal' ? ' green' : ''}`} />
            <span className={`demo-dir ${swap.direction}`}>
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
              className="num"
              style={{
                fontWeight: 600,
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
            <span
              style={{
                color: swap.direction === 'rebal' ? 'var(--success)' : 'var(--text-3)',
                fontSize: 12,
                textAlign: 'right',
              }}
            >
              {swap.feeNote}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
