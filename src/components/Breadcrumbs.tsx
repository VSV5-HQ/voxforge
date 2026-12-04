import { ChevronRight } from 'lucide-react';
import { RoutePath } from '../seo/routes';

interface BreadcrumbsProps {
  currentLabel: string;
  onNavigate: (path: RoutePath) => void;
}

export function Breadcrumbs({ currentLabel, onNavigate }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
        <li>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="text-slate-600 hover:text-blue-700 hover:underline underline-offset-4 transition-colors"
          >
            Home
          </a>
        </li>
        <li aria-hidden="true" className="text-slate-400">
          <ChevronRight className="h-3.5 w-3.5" />
        </li>
        <li aria-current="page" className="font-semibold text-slate-900">
          {currentLabel}
        </li>
      </ol>
    </nav>
  );
}
