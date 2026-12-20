import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { HERO_PIPELINE_STAGES } from '../../data/landingContent';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

export function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32">
      {/* Subtle dark-navy and emerald atmospheric background glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute -top-28 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/12 blur-3xl sm:h-[30rem] sm:w-[42rem]" />
        <div className="absolute right-0 bottom-0 h-72 w-72 rounded-full bg-emerald-600/8 blur-3xl" />
      </div>

      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Value proposition & primary CTA */}
          <div className="lg:col-span-6 lg:pr-4">
            <Badge>
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              AI LLM Cost Optimizer
            </Badge>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
              Cut avoidable LLM API spend without compromising output quality.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              TokenWise audits how your application spends tokens across prompts, context
              windows, model choices, and completions—helping your team eliminate hidden
              bloat, unlock caching opportunities, and route every task to the right model.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Button
                size="lg"
                onClick={() => navigate('/analyze')}
                className="w-full sm:w-auto"
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                Analyze My AI Costs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <a
                href="#how-it-works"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-navy-600 bg-navy-900/70 px-6 py-3.5 text-base font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:bg-navy-800 hover:text-white sm:w-auto"
              >
                How It Works
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 border-t border-navy-800 pt-6 text-sm text-slate-300 sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>Works with OpenAI, Anthropic, Gemini &amp; local APIs</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>Actionable engineering diagnostics, zero guesswork</span>
              </div>
            </div>
          </div>

          {/* Right column: Clean visual representation of the Optimization Pipeline */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl border border-navy-700/90 bg-navy-900/90 p-5 shadow-2xl shadow-navy-950/80 sm:p-7">
              <div className="flex items-center justify-between border-b border-navy-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      TokenWise Optimization Pipeline
                    </p>
                    <p className="text-xs text-slate-400">
                      Four structural levers evaluated per LLM workflow
                    </p>
                  </div>
                </div>
                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300">
                  AUDIT READY
                </span>
              </div>

              <div className="mt-5 space-y-3.5">
                {HERO_PIPELINE_STAGES.map((item, idx) => (
                  <div
                    key={item.id}
                    className="group rounded-xl border border-navy-700/70 bg-navy-950/65 p-4 transition-colors hover:border-emerald-500/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/15 font-mono text-xs font-semibold text-emerald-400">
                          0{idx + 1}
                        </span>
                        <h2 className="text-sm font-semibold text-white">
                          {item.stage}
                        </h2>
                      </div>
                      <span className="rounded-full bg-navy-800 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                        {item.target}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
