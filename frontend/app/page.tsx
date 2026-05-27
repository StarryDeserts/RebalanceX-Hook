import Nav from '@/components/nav';
import { LandingFooter } from '@/components/footer';
import DeploymentGrid from '@/components/deployment-grid';
import HeroSection from '@/components/landing/hero-section';
import MechanismSection from '@/components/landing/mechanism-section';
import WhyHookSection from '@/components/landing/why-hook-section';
import DemoPreviewSection from '@/components/landing/demo-preview-section';
import CtaBand from '@/components/landing/cta-band';

export default function LandingPage() {
  return (
    <>
      <Nav activePage="home" />
      <HeroSection />
      <MechanismSection />
      <WhyHookSection />
      <DemoPreviewSection />
      <section className="container section" id="proof">
        <div className="section-head">
          <div className="section-eyebrow">Proof</div>
          <h2 className="section-title-lg">Deployed and observable on X Layer Testnet.</h2>
          <p className="section-desc">
            Every address, every event — verifiable on OKLink. Full integration
            manifest in{' '}
            <span style={{ fontFamily: 'var(--mono)', fontSize: '13.5px' }}>
              docs/CONTRACT_INTEGRATION.md
            </span>
            .
          </p>
        </div>
        <DeploymentGrid variant="landing" />
        <CtaBand />
      </section>
      <LandingFooter />
    </>
  );
}
