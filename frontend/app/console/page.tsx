import Nav from '@/components/nav';
import { ConsoleFooter } from '@/components/footer';
import DeploymentGrid from '@/components/deployment-grid';
import FoldSection from '@/components/console/fold-section';
import MechanismCards from '@/components/console/mechanism-cards';
import EventTimeline from '@/components/console/event-timeline';

export default function ConsolePage() {
  return (
    <div className="page-console">
      <Nav activePage="console" />

      <FoldSection />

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
