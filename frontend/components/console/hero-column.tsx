import { Bolt } from '../icons';

export default function HeroColumn() {
  return (
    <div className="hero-col">
      <span className="hero-eyebrow">
        <Bolt />
        Uniswap v4 Hook · X Layer
      </span>
      <h1 className="hero-title">
        Self-stabilizing<br />
        pools, <span className="grad">live onchain.</span>
      </h1>
      <div className="hero-sub">
        Same-side crowded swaps pay more. Rebalancing swaps pay less.
        Try it in the Swap Lab — every click emits a real{' '}
        <span style={{ fontFamily: 'var(--mono)', fontSize: '12.5px' }}>FlowStateUpdated</span>{' '}
        event.
      </div>
      <div className="mini-steps">
        <div className="mini-step">
          <div className="mini-step-num">1</div>
          <div className="mini-step-text">
            <b>Detect</b> <span>· Hook reads order-flow imbalance</span>
          </div>
        </div>
        <div className="mini-step">
          <div className="mini-step-num">2</div>
          <div className="mini-step-text">
            <b>Adjust</b> <span>· Fee scaled per swap direction</span>
          </div>
        </div>
        <div className="mini-step">
          <div className="mini-step-num">3</div>
          <div className="mini-step-text">
            <b>Rebalance</b> <span>· Incentives pull pool toward neutral</span>
          </div>
        </div>
      </div>
    </div>
  );
}
