import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMedicosQuery } from '@/features/medicos/hooks/use-medicos';

const EMPTY_VALUE = '__ALL__';

interface MedicoSelectProps {
  value?: number;
  onValueChange: (value: number | undefined) => void;
  soloActivos?: boolean;
  allowEmpty?: boolean;
  emptyLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  ariaInvalid?: boolean;
}

/**
 * Selector reutilizable de profesionales médicos (habilitado para los 3 roles en lectura).
 */
export function MedicoSelect({
  value,
  onValueChange,
  soloActivos = true,
  allowEmpty = false,
  emptyLabel = 'Todos los médicos',
  placeholder = 'Seleccioná un médico',
  disabled = false,
  id,
  className,
  ariaInvalid,
}: MedicoSelectProps) {
  const { data, isLoading, isError } = useMedicosQuery({
    soloActivos,
    pagina: 1,
    registrosPorPagina: 100,
  });

  const medicos = data?.items ?? [];
  const selectValue =
    value !== undefined ? String(value) : allowEmpty ? EMPTY_VALUE : '';

  return (
    <Select
      value={selectValue}
      onValueChange={(next) => {
        if (next === EMPTY_VALUE || !next) {
          onValueChange(undefined);
        } else {
          onValueChange(Number(next));
        }
      }}
      disabled={disabled || isLoading || isError}
    >
      <SelectTrigger id={id} className={className} aria-invalid={ariaInvalid}>
        <SelectValue
          placeholder={
            isLoading
              ? 'Cargando médicos…'
              : isError
                ? 'Error al cargar médicos'
                : placeholder
          }
        />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty ? (
          <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem>
        ) : null}
        {medicos.map((medico) => (
          <SelectItem key={medico.idMedico} value={String(medico.idMedico)}>
            {medico.apellido}, {medico.nombre} ({medico.matricula})
            {!medico.activo ? ' — Inactivo' : ''}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
