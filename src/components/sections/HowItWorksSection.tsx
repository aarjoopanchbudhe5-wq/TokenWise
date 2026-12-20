import { WORKFLOW_STEPS } from '../../data/landingContent';
import { Card } from '../ui/Card';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-navy-800/80 bg-navy-900/35 py-20 sm:py-24"
    >
      <Container>
        <SectionHeader
          eyebrow="How It Works"
          title="From opaque token bills to clear engineering actions"
          description="TokenWise breaks down LLM cost optimization into a structured, repeatable workflow for your engineering team."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {WORKFLOW_STEPS.map((step) => (
            <Card key={step.stepNumber} interactive className="flex flex-col justify-between">
              <div>
                <span className="inline-flex rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-400">
                  STEP {step.stepNumber}
                </span>
                <h3 className="mt-4 text-xl font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 border-t border-navy-800 pt-4">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Outcome
                </p>
                <p className="mt-1 text-sm font-medium text-emerald-300">
                  {step.outcome}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
