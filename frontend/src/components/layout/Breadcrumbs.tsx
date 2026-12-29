import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation, useMatches } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { ROUTE_LABELS } from '@/components/layout/nav-config';

interface RouteHandle {
  breadcrumb?: string;
}

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items?: readonly BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const location = useLocation();
  const matches = useMatches();
  const { homeRoute } = useAuth();

  const resolvedItems: BreadcrumbItem[] = items
    ? [...items]
    : (() => {
        const handleCrumbs = matches
          .map((match) => ({
            pathname: match.pathname,
            breadcrumb: (match.handle as RouteHandle | undefined)?.breadcrumb,
          }))
          .filter((m): m is { pathname: string; breadcrumb: string } =>
            Boolean(m.breadcrumb),
          );

        if (handleCrumbs.length > 0) {
          return handleCrumbs.map((crumb, idx) => ({
            label: crumb.breadcrumb,
            to: idx < handleCrumbs.length - 1 ? crumb.pathname : undefined,
          }));
        }

        const segments = location.pathname.split('/').filter(Boolean);
        return segments.map((segment, index) => {
          const isNumeric = /^\d+$/.test(segment);
          const label = isNumeric
            ? `#${segment}`
            : ROUTE_LABELS[segment] ??
              segment.charAt(0).toUpperCase() + segment.slice(1);
          const path = `/${segments.slice(0, index + 1).join('/')}`;
          return {
            label,
            to: index < segments.length - 1 ? path : undefined,
          };
        });
      })();

  if (resolvedItems.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm text-slate-500">
        <li className="shrink-0">
          <Link
            to={homeRoute}
            className="inline-flex items-center rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Ir al inicio"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </Link>
        </li>

        {resolvedItems.map((item, idx) => {
          const isLast = idx === resolvedItems.length - 1;
          return (
            <li
              key={`${item.label}-${idx}`}
              className="flex min-w-0 items-center gap-1.5"
            >
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-slate-300"
                aria-hidden="true"
              />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="truncate rounded-md px-1 py-0.5 text-slate-500 transition-colors hover:text-slate-900"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={
                    isLast
                      ? 'truncate font-medium text-slate-900'
                      : 'truncate text-slate-500'
                  }
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
