import { ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

export function CTASection() {
  const navigate = useNavigate();

  return (
    <section className="border-t border-navy-800/80 py-20 sm:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-navy-900 via-navy-800/90 to-navy-900 p-8 sm:p-12 lg:p-14">
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Start Your Audit
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to see where your LLM tokens are going?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Model your active AI providers, token averages, caching prefixes, and
                batch workloads in our interactive calculator.
              </p>
            </div>

            <div className="w-full shrink-0 lg:w-auto">
              <Button
                size="lg"
                onClick={() => navigate('/analyze')}
                className="w-full lg:w-auto"
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                Analyze My AI Costs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
