import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useEspecialidadesQuery } from '@/features/catalogos/hooks/use-catalogos';

const EMPTY_VALUE = '__ALL__';

interface EspecialidadSelectProps {
  value?: number;
  onValueChange: (value: number | undefined) => void;
  soloActivas?: boolean;
  allowEmpty?: boolean;
  emptyLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  ariaInvalid?: boolean;
}

export function EspecialidadSelect({
  value,
  onValueChange,
  soloActivas = true,
  allowEmpty = false,
  emptyLabel = 'Todas las especialidades',
  placeholder = 'Seleccioná una especialidad',
  disabled = false,
  id,
  className,
  ariaInvalid,
}: EspecialidadSelectProps) {
  const { data: especialidades = [], isLoading, isError } =
    useEspecialidadesQuery(soloActivas);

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
              ? 'Cargando especialidades…'
              : isError
                ? 'Error al cargar especialidades'
                : placeholder
          }
        />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty ? (
          <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem>
        ) : null}
        {especialidades.map((esp) => (
          <SelectItem
            key={esp.idEspecialidad}
            value={String(esp.idEspecialidad)}
          >
            {esp.nombre}
            {!esp.activo ? ' (Inactiva)' : ''}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
