import { useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '../../data/landingContent';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { Logo } from '../ui/Logo';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleAnalyzeClick = () => {
    setMobileMenuOpen(false);
    navigate('/analyze');
  };

  const isAnalyzePage = location.pathname === '/analyze';

  return (
    <header className="sticky top-0 z-40 border-b border-navy-800/90 bg-navy-950/85 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 sm:h-18">
          <Logo />

          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                to={`/${item.href}`}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-emerald-400 focus:outline-none focus-visible:text-emerald-400"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/analyze"
              className={`text-sm font-medium transition-colors focus:outline-none ${
                isAnalyzePage
                  ? 'text-emerald-400'
                  : 'text-slate-300 hover:text-emerald-400'
              }`}
            >
              Workload Calculator
            </Link>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Button size="sm" onClick={handleAnalyzeClick}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Analyze My AI Costs
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-navy-700 bg-navy-900 p-2 text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {mobileMenuOpen && (
        <div className="border-t border-navy-800 bg-navy-950/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                to={`/${item.href}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-navy-800 hover:text-emerald-400"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/analyze"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-navy-800 ${
                isAnalyzePage
                  ? 'text-emerald-400'
                  : 'text-slate-200 hover:text-emerald-400'
              }`}
            >
              Workload Calculator
            </Link>
            <div className="pt-2">
              <Button fullWidth size="md" onClick={handleAnalyzeClick}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Analyze My AI Costs
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
