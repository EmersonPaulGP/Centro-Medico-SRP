import { Activity } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useUiStore } from '@/app/ui-store';
import { SidebarNavContent } from '@/components/layout/SidebarNavContent';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Centro Médico SRP';

export function MobileNav() {
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  return (
    <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <SheetContent side="left" className="p-0 lg:hidden">
        <SheetHeader className="border-b border-slate-200 px-4 py-4">
          <div className="flex items-center gap-2.5 pr-6">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 leading-tight">
              <SheetTitle className="truncate text-sm font-semibold text-slate-900">
                {APP_NAME}
              </SheetTitle>
              <SheetDescription className="truncate text-[11px] text-slate-500">
                Gestión Clínica y Administrativa
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <SidebarNavContent onNavigate={() => setMobileNavOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
