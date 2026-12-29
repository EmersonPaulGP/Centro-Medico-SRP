import { NavLink } from 'react-router-dom';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAuth } from '@/features/auth';
import {
  NAV_ITEMS,
  NAV_SECTIONS,
  type NavItem,
} from '@/components/layout/nav-config';
import { cn } from '@/lib/utils';

interface SidebarNavContentProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

function SidebarNavItem({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  const link = (
    <NavLink
      to={item.to}
      end={item.to === '/dashboard'}
      onClick={onNavigate}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex items-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
          collapsed ? 'h-10 w-10 justify-center mx-auto' : 'gap-3 px-3 py-2.5',
          isActive
            ? 'bg-sky-50 text-sky-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'h-5 w-5 shrink-0 transition-colors',
              isActive
                ? 'text-sky-600'
                : 'text-slate-400 group-hover:text-slate-600',
            )}
            aria-hidden="true"
          />
          {!collapsed ? <span className="truncate">{item.label}</span> : null}
        </>
      )}
    </NavLink>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={150}>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={10}>
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return link;
}

export function SidebarNavContent({
  collapsed = false,
  onNavigate,
}: SidebarNavContentProps) {
  const { hasRole } = useAuth();

  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-5">
      {NAV_SECTIONS.map((section) => {
        const visibleItems = NAV_ITEMS.filter(
          (item) =>
            item.section === section.key && hasRole(...item.allowedRoles),
        );

        if (visibleItems.length === 0) {
          return null;
        }

        return (
          <div key={section.key} className="space-y-1">
            {!collapsed ? (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {section.label}
              </p>
            ) : (
              <div
                className="mx-auto my-2 h-px w-6 bg-slate-200"
                aria-hidden="true"
              />
            )}
            <ul className="space-y-1">
              {visibleItems.map((item) => (
                <li key={item.to}>
                  <SidebarNavItem
                    item={item}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
