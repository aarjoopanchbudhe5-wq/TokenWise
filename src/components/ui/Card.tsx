import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function Card({
  children,
  className = '',
  interactive = false,
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-navy-700/80 bg-navy-900/85 p-6 backdrop-blur-sm ${
        interactive
          ? 'transition-all duration-200 hover:border-emerald-500/40 hover:bg-navy-800/80'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
