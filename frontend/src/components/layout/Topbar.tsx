import { ChevronDown, LogOut, Menu, RefreshCw } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { RolBadge } from '@/components/shared/StatusBadge';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { useUiStore } from '@/app/ui-store';
import { useAuth } from '@/features/auth';
import { ApiNormalizedError } from '@/lib/api-error';
import { useHealthQuery } from '@/lib/health-api';
import { cn } from '@/lib/utils';

function getInitials(nombre?: string, apellido?: string): string {
  const first = nombre?.trim().charAt(0) ?? '';
  const last = apellido?.trim().charAt(0) ?? '';
  const initials = `${first}${last}`.toUpperCase();
  return initials || 'U';
}

function TopbarHealthIndicator() {
  const { data, error, isLoading, isFetching, refetch } = useHealthQuery({
    refetchInterval: 60_000,
  });

  const isHealthy = Boolean(data && data.status.toLowerCase() === 'healthy');
  const isDbDown = error instanceof ApiNormalizedError && error.status === 503;

  const dotClass = isLoading
    ? 'bg-slate-400 animate-pulse'
    : isHealthy
      ? 'bg-emerald-500'
      : 'bg-rose-500';

  const label = isLoading
    ? 'API…'
    : isHealthy
      ? 'API operativa'
      : isDbDown
        ? 'API sin BD'
        : 'API offline';

  return (
    <button
      type="button"
      onClick={() => {
        if (!isHealthy && !isFetching) {
          void refetch();
        }
      }}
      title={
        isHealthy
          ? `Base de datos: ${data?.database ?? 'OK'}`
          : 'Click para reintentar verificación de salud'
      }
      aria-label={`Estado de la API: ${label}`}
      className={cn(
        'hidden items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors sm:inline-flex',
        isHealthy
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default'
          : isLoading
            ? 'border-slate-200 bg-slate-50 text-slate-600 cursor-default'
            : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer',
      )}
    >
      {isFetching && !isLoading ? (
        <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
      ) : (
        <span
          className={cn('inline-block h-2 w-2 rounded-full', dotClass)}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </button>
  );
}

export function Topbar() {
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const { user, role, logout } = useAuth();

  const fullName = user ? `${user.nombre} ${user.apellido}` : 'Usuario';
  const initials = getInitials(user?.nombre, user?.apellido);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 print:hidden">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setMobileNavOpen(true)}
          className="lg:hidden text-slate-600"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>

        <Breadcrumbs />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <TopbarHealthIndicator />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 text-left transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              aria-label="Menú de usuario"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="hidden min-w-0 flex-col leading-tight md:flex">
                <span className="max-w-[160px] truncate text-sm font-medium text-slate-900">
                  {fullName}
                </span>
                {role ? (
                  <span className="text-[11px] text-slate-500">{role}</span>
                ) : null}
              </div>
              <ChevronDown
                className="hidden h-4 w-4 text-slate-400 md:block"
                aria-hidden="true"
              />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="space-y-1.5 font-normal">
              <p className="truncate text-sm font-semibold text-slate-900">
                {fullName}
              </p>
              {user ? (
                <p className="truncate font-mono text-xs text-slate-500">
                  {user.email}
                </p>
              ) : null}
              {role ? (
                <div className="pt-0.5">
                  <RolBadge rol={role} />
                </div>
              ) : null}
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onSelect={logout}
              className="text-rose-600 focus:bg-rose-50 focus:text-rose-700"
            >
              <LogOut aria-hidden="true" />
              <span>Cerrar sesión</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
