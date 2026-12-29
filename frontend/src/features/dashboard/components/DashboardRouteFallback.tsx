import { CardGridSkeleton } from '@/components/shared';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardRouteFallback() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <CardGridSkeleton count={4} className="sm:grid-cols-2 xl:grid-cols-4" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Skeleton className="h-[390px] rounded-xl xl:col-span-7" />
        <Skeleton className="h-[390px] rounded-xl xl:col-span-5" />
      </div>
    </div>
  );
}
