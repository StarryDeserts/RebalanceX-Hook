import { Check } from '../icons';

export default function WhyHookSection() {
  return (
    <section className="container section">
      <div className="why-grid">
        <div className="why-text">
          <div className="section-eyebrow">Why a Hook</div>
          <h3>Pool-level behavior, not a frontend hint.</h3>
          <p>
            RebalanceX is not a router trick or a UI suggestion. The fee logic
            lives inside the pool itself, in Uniswap v4 Hook callbacks{' '}
            <code
              style={{
                fontFamily: 'var(--mono)',
                fontSize: 13,
                background: '#F2F3F7',
                padding: '2px 6px',
                borderRadius: 5,
              }}
            >
              beforeSwap
            </code>{' '}
            and{' '}
            <code
              style={{
                fontFamily: 'var(--mono)',
                fontSize: 13,
                background: '#F2F3F7',
                padding: '2px 6px',
                borderRadius: 5,
              }}
            >
              afterSwap
            </code>
            .
          </p>
          <p>
            Any router, aggregator, or contract that swaps against the pool
            gets the same dynamic fee — automatically.
          </p>
          <ul>
            <li>
              <Check />
              <span>Enforced onchain, per swap</span>
            </li>
            <li>
              <Check />
              <span>Works for every caller, not just our frontend</span>
            </li>
            <li>
              <Check />
              <span>
                Emits{' '}
                <code style={{ fontFamily: 'var(--mono)', fontSize: '12.5px' }}>
                  FlowStateUpdated
                </code>{' '}
                events as onchain proof
              </span>
            </li>
          </ul>
        </div>

        <div className="why-visual">
          <div className="head">
            <span>RebalanceXHook.sol</span>
            <span>Uniswap v4</span>
          </div>
          <pre style={{ margin: 0, fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>
            <span className="c">{'// per-swap, inside the pool'}</span>
            {'\n'}
            <span className="k">function</span> beforeSwap(...) <span className="k">external</span>{' '}
            {'{'}
            {'\n'}
            {'  '}
            <span className="k">uint24</span> fee = <span className="w">computeFee</span>
            (flowScore, dir);
            {'\n'}
            {'  '}poolManager.<span className="w">updateDynamicLPFee</span>(key, fee);
            {'\n'}
            {'}'}
            {'\n\n'}
            <span className="k">function</span> afterSwap(...) <span className="k">external</span>{' '}
            {'{'}
            {'\n'}
            {'  '}flowScore = <span className="s">clamp</span>(flowScore + delta, -3, 3);
            {'\n'}
            {'  '}
            <span className="k">emit</span> <span className="s">FlowStateUpdated</span>(score, fee,
            dir);
            {'\n'}
            {'}'}
          </pre>
        </div>
      </div>
    </section>
  );
}
