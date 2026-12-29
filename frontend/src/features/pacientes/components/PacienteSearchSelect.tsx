import { useEffect, useState } from 'react';
import { Check, ChevronsUpDown, Loader2, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import {
  usePacienteDetailQuery,
  usePacientesQuery,
} from '@/features/pacientes/hooks/use-pacientes';
import type { PacienteDto } from '@/features/pacientes/types/pacientes';

interface PacienteSearchSelectProps {
  value?: number;
  onValueChange: (pacienteId: number | undefined, paciente?: PacienteDto) => void;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  ariaInvalid?: boolean;
}

/**
 * Selector con búsqueda remota debounced sobre GET /api/v1/pacientes?soloActivos=true.
 * Reutilizable en Turnos (007), Historia Clínica (008) y Pagos (009).
 */
export function PacienteSearchSelect({
  value,
  onValueChange,
  placeholder = 'Buscar paciente por nombre o DNI…',
  allowClear = false,
  disabled = false,
  id,
  className,
  ariaInvalid,
}: PacienteSearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data: listData, isFetching } = usePacientesQuery(
    {
      busqueda: debouncedSearch || undefined,
      soloActivos: true,
      pagina: 1,
      registrosPorPagina: 15,
    },
    { enabled: open },
  );

  const { data: selectedPaciente } = usePacienteDetailQuery(value ?? 0, {
    enabled: Boolean(value && value > 0),
  });

  const pacientes = listData?.items ?? [];

  const displayLabel = selectedPaciente
    ? `${selectedPaciente.apellido}, ${selectedPaciente.nombre} — DNI ${selectedPaciente.dni}`
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn('relative flex w-full items-center', className)}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={ariaInvalid}
            disabled={disabled}
            className={cn(
              'h-10 w-full justify-between px-3 font-normal',
              !selectedPaciente && 'text-slate-400',
              allowClear && value ? 'pr-16' : 'pr-9',
            )}
          >
            <span className="truncate">{displayLabel}</span>
            <ChevronsUpDown
              className="h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
          </Button>
        </PopoverTrigger>

        {allowClear && value && !disabled ? (
          <button
            type="button"
            onClick={() => onValueChange(undefined)}
            aria-label="Limpiar paciente seleccionado"
            className="absolute right-8 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-2"
      >
        <div className="relative mb-2">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Escribí nombre, apellido o DNI…"
            className="h-9 pl-8 text-sm"
            autoFocus
          />
        </div>

        <div className="max-h-60 overflow-y-auto space-y-0.5">
          {isFetching ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
              Buscando pacientes…
            </div>
          ) : pacientes.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No se encontraron pacientes activos.
            </p>
          ) : (
            pacientes.map((pac) => {
              const isSelected = pac.idPaciente === value;
              return (
                <button
                  key={pac.idPaciente}
                  type="button"
                  onClick={() => {
                    onValueChange(pac.idPaciente, pac);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-100',
                    isSelected && 'bg-sky-50 text-sky-900',
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {pac.apellido}, {pac.nombre}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      DNI {pac.dni} · {pac.edad} años
                    </p>
                  </div>
                  {isSelected ? (
                    <Check
                      className="h-4 w-4 shrink-0 text-sky-600"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
