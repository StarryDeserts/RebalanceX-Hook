export default function MechanismCards() {
  return (
    <section className="container section" id="mechanism">
      <div className="section-head">
        <div>
          <div className="section-title">Mechanism · how the Hook adjusts fees</div>
          <div className="section-sub">
            Three modes, one continuous rule — enforced inside Uniswap v4 beforeSwap / afterSwap
          </div>
        </div>
      </div>
      <div className="mech-grid">
        <div className="mech-card">
          <span className="mech-tag tag-neutral">● Neutral</span>
          <div className="mech-fee num">0.30%</div>
          <div className="mech-range">flowScore in [-1, +1]</div>
          <div className="mech-desc">
            Base fee. Pool behaves like a normal Uniswap v4 pool with the dynamic-fee Hook attached.
          </div>
        </div>
        <div className="mech-card mech-crowded">
          <span className="mech-tag tag-crowded">▲ Crowded flow</span>
          <div className="mech-fee num">up to 1.00%</div>
          <div className="mech-range">flowScore +2 / +3</div>
          <div className="mech-desc">
            Same-direction swaps stack pressure. The Hook scales the fee up to discourage piling on.
          </div>
        </div>
        <div className="mech-card mech-rebal">
          <span className="mech-tag tag-rebal">▼ Rebalancing flow</span>
          <div className="mech-fee num">from 0.05%</div>
          <div className="mech-range">flowScore -2 / -3</div>
          <div className="mech-desc">
            Opposite-direction swaps relieve pressure. The Hook discounts the fee to reward rebalancers.
          </div>
        </div>
      </div>
    </section>
  );
}
