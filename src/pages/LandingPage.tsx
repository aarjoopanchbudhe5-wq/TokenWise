import { CapabilitiesSection } from '../components/sections/CapabilitiesSection';
import { CTASection } from '../components/sections/CTASection';
import { HeroSection } from '../components/sections/HeroSection';
import { HowItWorksSection } from '../components/sections/HowItWorksSection';

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <CapabilitiesSection />
      <CTASection />
    </>
  );
}
