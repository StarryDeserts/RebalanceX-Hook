import Link from 'next/link';
import { ArrowRight, GitHub } from '../icons';

export default function CtaBand() {
  return (
    <div className="cta-band">
      <h3>See the Hook react in real time.</h3>
      <p>Two buttons. Four swaps. The pool stabilizes itself.</p>
      <div className="row">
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
    </div>
  );
}
