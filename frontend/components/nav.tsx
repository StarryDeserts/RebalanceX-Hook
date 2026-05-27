'use client';

import Link from 'next/link';
import { ArrowRight, GitHub } from './icons';
import { useWallet } from '@/lib/wallet-context';
import { truncateAddress } from '@/lib/contracts';

export default function Nav({ activePage }: { activePage: 'home' | 'console' }) {
  const { address, isConnected, isCorrectNetwork, connect, disconnect, switchNetwork } = useWallet();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Link href="/" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="RebalanceX" className="brand-logo" width={170} height={34} />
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
              href="https://github.com/StarryDeserts/RebalanceX-Hook"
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
          ) : !isConnected ? (
            <button className="btn btn-primary" onClick={connect}>
              Connect Wallet
            </button>
          ) : !isCorrectNetwork ? (
            <button className="btn btn-danger" onClick={switchNetwork}>
              Wrong Network
            </button>
          ) : (
            <button className="btn" onClick={disconnect} title="Click to disconnect">
              <span className="wallet-dot" />
              <span className="wallet-addr">{truncateAddress(address!)}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
