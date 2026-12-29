import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Breadcrumbs,
  type BreadcrumbItem,
} from '@/components/layout/Breadcrumbs';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  backTo?: string;
  backLabel?: string;
  breadcrumbs?: readonly BreadcrumbItem[];
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  backTo,
  backLabel = 'Volver',
  breadcrumbs,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <Breadcrumbs items={breadcrumbs} />
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          {backTo ? (
            <div className="mb-1">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="-ml-2 h-7 px-2 text-slate-500 hover:text-slate-900"
              >
                <Link to={backTo}>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{backLabel}</span>
                </Link>
              </Button>
            </div>
          ) : null}
          <h1 className="truncate text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          {description ? (
            <p className="text-sm text-slate-500">{description}</p>
          ) : null}
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}
