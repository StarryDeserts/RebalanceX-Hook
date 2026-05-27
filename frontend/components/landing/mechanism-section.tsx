import { Lines, Refresh } from '../icons';

export default function MechanismSection() {
  return (
    <section className="container section" id="mechanism">
      <div className="section-head">
        <div className="section-eyebrow">Mechanism</div>
        <h2 className="section-title-lg">A pool that responds to its own flow</h2>
        <p className="section-desc">
          RebalanceX turns a Uniswap v4 pool into a self-stabilizing market.
          Three steps, one continuous rule — enforced per swap by the Hook.
        </p>
      </div>

      <div className="mech-grid">
        <div className="mech-card">
          <div className="mech-step s1">1</div>
          <div className="mech-card-title">Detect flow</div>
          <div className="mech-card-desc">
            Track short-term order-flow imbalance with <b>flowScore</b>,
            bounded between -3 and +3.
          </div>
        </div>
        <div className="mech-card">
          <div className="mech-step s2">2</div>
          <div className="mech-card-title">Adjust fees</div>
          <div className="mech-card-desc">
            Same-side crowded swaps pay higher LP fees — up to <b>1.00%</b> —
            scaled by the current flowScore.
          </div>
        </div>
        <div className="mech-card">
          <div className="mech-step s3">3</div>
          <div className="mech-card-title">Reward rebalancing</div>
          <div className="mech-card-desc">
            Opposite-direction swaps get discounted fees — as low as{' '}
            <b>0.05%</b> — to pull the pool back toward neutral.
          </div>
        </div>
      </div>

      <div className="lifecycle">
        <span className="lifecycle-step">
          <Lines />
          Swap
        </span>
        <span className="lifecycle-arrow">→</span>
        <span className="lifecycle-step">
          <code>beforeSwap</code> adjusts fee
        </span>
        <span className="lifecycle-arrow">→</span>
        <span className="lifecycle-step">
          <code>afterSwap</code> updates flowScore
        </span>
        <span className="lifecycle-arrow">→</span>
        <span className="lifecycle-step">
          Next swap reacts
          <Refresh />
        </span>
      </div>
    </section>
  );
}
