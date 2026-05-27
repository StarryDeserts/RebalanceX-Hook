import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, GitHub } from './icons';

export default function Nav({ activePage }: { activePage: 'home' | 'console' }) {
  return (
    <header className="nav">
      <div className="container nav-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Link href="/" className="brand">
            <Image src="/logo.png" alt="RebalanceX" className="brand-logo" width={130} height={26} priority />
          </Link>
          <nav className="nav-links">
            <Link className={`nav-link${activePage === 'console' ? ' active' : ''}`} href="/console">
              Console
            </Link>
            <Link className="nav-link" href={activePage === 'home' ? '#mechanism' : '/#mechanism'}>
              Mechanism
            </Link>
            <Link className="nav-link" href={activePage === 'home' ? '#proof' : '/#proof'}>
              Proof
            </Link>
            <a
              className="nav-link"
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHub className="ic-sm" />
              GitHub
            </a>
          </nav>
        </div>
        <div className="nav-right">
          <span className="badge badge-hook">
            <span className="dot" />
            Hook live
          </span>
          <span className="badge badge-xlayer">
            <span className="dot" />
            X Layer Testnet
          </span>
          {activePage === 'home' ? (
            <Link className="btn btn-primary" href="/console">
              Launch Demo Console
              <ArrowRight className="ic-sm" />
            </Link>
          ) : (
            <button className="btn btn-primary" disabled style={{ opacity: 0.5, cursor: 'default' }}>
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
