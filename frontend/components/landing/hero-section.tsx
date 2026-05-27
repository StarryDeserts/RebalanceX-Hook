import Link from 'next/link';
import { ArrowRight, GitHub, Bolt, Clock } from '../icons';
import MiniHookCard from './mini-hook-card';

export default function HeroSection() {
  return (
    <section className="container hero">
      <div className="hero-grid">
        <div>
          <span className="hero-eyebrow">
            <Bolt />
            Uniswap v4 Hook · OKX X Layer
          </span>

          <h1 className="hero-title">
            Self-stabilizing<br />
            Uniswap v4 pools<br />
            on <span className="grad">X Layer.</span>
          </h1>

          <p className="hero-sub">
            Crowded same-side swaps pay higher LP fees. Rebalancing swaps get
            discounted fees. All enforced at the pool level by Uniswap v4 Hooks —
            not by a frontend hint.
          </p>

          <div className="hero-ctas">
            <Link className="btn btn-primary btn-lg" href="/console">
              Launch Demo Console
              <ArrowRight />
            </Link>
            <a
              className="btn btn-lg btn-ghost"
              href="https://github.com/StarryDeserts/RebalanceX-Hook"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHub />
              View GitHub
            </a>
          </div>

          <div className="hero-signals">
            <span className="badge badge-hook">
              <span className="dot" />
              Hook deployed
            </span>
            <span className="badge badge-xlayer">
              <span className="dot" />
              X Layer Testnet · 1952
            </span>
            <span className="badge" style={{ background: '#fff' }}>
              <Clock />
              Live on testnet
            </span>
          </div>
        </div>

        <MiniHookCard />
      </div>
    </section>
  );
}
