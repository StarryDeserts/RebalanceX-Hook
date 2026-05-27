import Link from 'next/link';

export function LandingFooter() {
  return (
    <div className="foot">
      <div className="container">
        <div className="foot-grid">
          <div>
            <div style={{ color: 'var(--text-2)', marginBottom: 4 }}>
              Built for <b style={{ color: 'var(--text)' }}>OKX X Layer</b> · &quot;Build X Hook the Future&quot;
            </div>
            <div>Powered by Uniswap v4 Hooks · Testnet mock-token demo. Not financial advice.</div>
          </div>
          <div className="foot-links">
            <Link href="/console">Console</Link>
            <Link href="#mechanism">Mechanism</Link>
            <Link href="#proof">Proof</Link>
            <a href="https://github.com/StarryDeserts/RebalanceX-Hook" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a
              href="https://www.okx.com/web3/explorer/xlayer-test"
              target="_blank"
              rel="noopener noreferrer"
            >
              OKLink
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConsoleFooter() {
  return (
    <div className="foot">
      <div className="container">
        <div className="foot-grid">
          <div>RebalanceX Hook · OKX X Layer &quot;Build X Hook the Future&quot; hackathon</div>
          <div>Uniswap v4 Hook · Demo console</div>
        </div>
      </div>
    </div>
  );
}
