import { Check } from 'lucide-react';
import { CAPABILITIES } from '../../data/landingContent';
import { Card } from '../ui/Card';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

export function CapabilitiesSection() {
  return (
    <section id="capabilities" className="border-t border-navy-800/80 py-20 sm:py-24">
      <Container>
        <SectionHeader
          eyebrow="Capabilities"
          title="Built to target every driver of LLM API spend"
          description="Understand where input, context, routing, and output tokens accumulate—and what architectural adjustments reduce waste safely."
        />

        <div id="levers" className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((capability) => {
            const Icon = capability.icon;
            return (
              <Card key={capability.id} interactive className="flex flex-col">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-white">
                  {capability.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {capability.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-navy-800 pt-4 text-xs text-slate-300 sm:text-sm">
                  {capability.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
