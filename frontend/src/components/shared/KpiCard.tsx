import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type KpiVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

const VARIANT_STYLES: Record<KpiVariant, string> = {
  default: 'bg-slate-100 text-slate-700',
  info: 'bg-sky-50 text-sky-600',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-rose-50 text-rose-600',
};

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  variant?: KpiVariant;
  isLoading?: boolean;
  className?: string;
}

export function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'info',
  isLoading = false,
  className,
}: KpiCardProps) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {title}
            </p>
            {isLoading ? (
              <>
                <Skeleton className="h-8 w-24" />
                {subtitle ? <Skeleton className="h-3.5 w-32" /> : null}
              </>
            ) : (
              <>
                <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {value}
                </p>
                {subtitle ? (
                  <p className="text-xs text-slate-500">{subtitle}</p>
                ) : null}
              </>
            )}
          </div>

          {Icon ? (
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                VARIANT_STYLES[variant],
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
