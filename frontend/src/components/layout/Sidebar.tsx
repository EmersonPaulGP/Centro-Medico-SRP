import { Activity, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useUiStore } from '@/app/ui-store';
import { useAuth } from '@/features/auth';
import { SidebarNavContent } from '@/components/layout/SidebarNavContent';
import { cn } from '@/lib/utils';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Centro Médico SRP';

export function Sidebar() {
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const { homeRoute } = useAuth();

  return (
    <aside
      className={cn(
        'hidden shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 ease-in-out lg:flex print:hidden',
        sidebarCollapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-slate-200',
          sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4',
        )}
      >
        <Link
          to={homeRoute}
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          aria-label={APP_NAME}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white shadow-xs">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </div>
          {!sidebarCollapsed ? (
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-slate-900">
                {APP_NAME}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                Gestión Clínica
              </p>
            </div>
          ) : null}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <SidebarNavContent collapsed={sidebarCollapsed} />
      </div>

      <div className="shrink-0 border-t border-slate-200 p-3">
        {sidebarCollapsed ? (
          <Tooltip delayDuration={150}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="mx-auto flex text-slate-500 hover:text-slate-900"
                aria-label="Expandir menú lateral"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              Expandir menú
            </TooltipContent>
          </Tooltip>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="w-full justify-start gap-2 text-slate-500 hover:text-slate-900"
            aria-label="Colapsar menú lateral"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            <span>Colapsar menú</span>
          </Button>
        )}
      </div>
    </aside>
  );
}
