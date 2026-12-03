interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'compact';
}

export function BrandLogo({ size = 'md', tone = 'default' }: BrandLogoProps) {
  const iconBoxClasses =
    size === 'sm'
      ? 'h-7 w-7 rounded-lg'
      : size === 'lg'
        ? 'h-10 w-10 rounded-xl'
        : 'h-8 w-8 rounded-lg';

  const svgClasses =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  const wordmarkClasses =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`flex ${iconBoxClasses} items-center justify-center bg-gradient-to-br from-slate-950 via-blue-900 to-blue-600 text-white ring-1 ring-blue-500/20 shadow-xs`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={svgClasses}
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="5.5"
            width="2.4"
            height="8.5"
            rx="1.2"
            fill="currentColor"
            opacity="0.82"
          />
          <rect
            x="6.6"
            y="7.5"
            width="2.4"
            height="10"
            rx="1.2"
            fill="currentColor"
            opacity="0.94"
          />
          <rect
            x="10.8"
            y="3.5"
            width="2.4"
            height="17"
            rx="1.2"
            fill="currentColor"
          />
          <rect
            x="15"
            y="7.5"
            width="2.4"
            height="10"
            rx="1.2"
            fill="currentColor"
            opacity="0.94"
          />
          <rect
            x="19.1"
            y="5.5"
            width="2.4"
            height="8.5"
            rx="1.2"
            fill="currentColor"
            opacity="0.82"
          />
        </svg>
      </span>
      <span
        className={`font-display ${wordmarkClasses} font-bold tracking-tight leading-none`}
      >
        <span className="text-slate-950">Vox</span>
        <span className={tone === 'compact' ? 'text-blue-700' : 'text-blue-700'}>
          Forging
        </span>
      </span>
    </span>
  );
}
