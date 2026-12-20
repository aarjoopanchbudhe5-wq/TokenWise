import { Link } from 'react-router-dom';
import { NAV_ITEMS } from '../../data/landingContent';
import { Container } from '../ui/Container';
import { Logo } from '../ui/Logo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-navy-800/80 bg-navy-950 py-12">
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              TokenWise helps engineering and product teams identify token waste, improve
              prompt efficiency, and align LLM workloads with the right model tier.
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-6"
            aria-label="Footer Navigation"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                to={`/${item.href}`}
                className="text-sm text-slate-400 transition-colors hover:text-emerald-400"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/analyze"
              className="text-sm text-slate-400 transition-colors hover:text-emerald-400"
            >
              Workload Calculator
            </Link>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-navy-800/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {CURRENT_YEAR} TokenWise. Built for transparent LLM cost optimization.</p>
          <p>Model-agnostic prompt, caching &amp; routing analysis.</p>
        </div>
      </Container>
    </footer>
  );
}
