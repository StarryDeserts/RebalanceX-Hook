import Nav from '@/components/nav';
import { ConsoleFooter } from '@/components/footer';
import DeploymentGrid from '@/components/deployment-grid';
import HeroColumn from '@/components/console/hero-column';
import SwapLab from '@/components/console/swap-lab';
import HookStateCard from '@/components/console/hook-state-card';
import MechanismCards from '@/components/console/mechanism-cards';
import EventTimeline from '@/components/console/event-timeline';

export default function ConsolePage() {
  return (
    <div className="page-console">
      <Nav activePage="console" />

      <section className="container fold">
        <div className="fold-grid">
          <HeroColumn />
          <SwapLab />
          <HookStateCard />
        </div>
      </section>

      <MechanismCards />
      <EventTimeline />

      <section className="container section">
        <div className="section-head">
          <div>
            <div className="section-title">Deployment · X Layer Testnet</div>
            <div className="section-sub">
              Addresses sourced from{' '}
              <span style={{ fontFamily: 'var(--mono)' }}>docs/CONTRACT_INTEGRATION.md</span>
            </div>
          </div>
        </div>
        <DeploymentGrid variant="console" />
      </section>

      <ConsoleFooter />
    </div>
  );
}
