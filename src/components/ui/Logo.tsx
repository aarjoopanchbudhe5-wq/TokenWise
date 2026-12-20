import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className = '', showText = true }: LogoProps) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg ${className}`}
      aria-label="TokenWise Home"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-navy-800 border border-emerald-500/35 shadow-sm shadow-emerald-950/50">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20.227 7.25V16.75L12 21.5L3.773 16.75V7.25L12 2.5Z"
            stroke="#10B981"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M7.75 9.25H16.25"
            stroke="#34D399"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 9.25V16.75"
            stroke="#34D399"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showText && (
        <span className="text-lg font-bold tracking-tight text-white">
          Token<span className="text-emerald-400">Wise</span>
        </span>
      )}
    </Link>
  );
}
