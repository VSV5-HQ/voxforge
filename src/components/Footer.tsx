import { NAV_ITEMS, RoutePath } from '../seo/routes';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (path: RoutePath) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath
  ) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-flex items-center rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              <BrandLogo size="sm" />
            </a>
            <p className="mt-2.5 text-xs font-semibold uppercase tracking-wide text-blue-700">
              Forge Your Voice. Shape Your Sound.
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Browser-native online voice changer &amp; audio studio powered by
              the Web Audio API. Record, transform, preview, and export WAV,
              MP3, FLAC, or AIFF files without uploading audio to external
              servers.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className="whitespace-nowrap hover:text-slate-950 hover:underline underline-offset-4 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VoxForging. All rights reserved.</p>
          <p>Web Audio API · Local WAV/MP3/FLAC/AIFF Export · 100% Client-Side</p>
        </div>
      </div>
    </footer>
  );
}
