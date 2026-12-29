import { useState } from 'react';
import { ChevronDown, KeyRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ROLES, type Rol } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface SeedAccount {
  rol: Rol;
  email: string;
  password: string;
  nombre: string;
}

const SEED_ACCOUNTS: readonly SeedAccount[] = [
  {
    rol: ROLES.ADMINISTRADOR,
    email: 'admin@centromedico.com',
    password: 'Admin1234!',
    nombre: 'Carlos Administrador',
  },
  {
    rol: ROLES.RECEPCIONISTA,
    email: 'recepcion@centromedico.com',
    password: 'Recep1234!',
    nombre: 'Laura Sánchez',
  },
  {
    rol: ROLES.MEDICO,
    email: 'medico@centromedico.com',
    password: 'Medico1234!',
    nombre: 'Alejandro Pérez',
  },
] as const;

interface DevSeedAccountsProps {
  onSelect: (email: string, password: string) => void;
}

export function DevSeedAccounts({ onSelect }: DevSeedAccountsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/80">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
        aria-expanded={isOpen}
      >
        <span className="inline-flex items-center gap-2">
          <KeyRound className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
          Cuentas de prueba (solo desarrollo)
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-slate-400 transition-transform',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div className="space-y-2 border-t border-dashed border-slate-200 p-3">
          {SEED_ACCOUNTS.map((account) => (
            <div
              key={account.email}
              className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                    {account.rol}
                  </Badge>
                  <span className="truncate text-slate-500">{account.nombre}</span>
                </div>
                <p className="truncate font-mono text-[11px] text-slate-800">
                  {account.email}
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  {account.password}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelect(account.email, account.password)}
                className="shrink-0 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-700 transition-colors hover:bg-sky-100"
              >
                Usar
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
