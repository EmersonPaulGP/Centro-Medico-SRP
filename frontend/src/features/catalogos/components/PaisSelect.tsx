import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePaisesQuery } from '@/features/catalogos/hooks/use-catalogos';

const EMPTY_VALUE = '__ALL__';

interface PaisSelectProps {
  value?: string;
  onValueChange: (value: string | undefined) => void;
  allowEmpty?: boolean;
  emptyLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  ariaInvalid?: boolean;
}

export function PaisSelect({
  value,
  onValueChange,
  allowEmpty = false,
  emptyLabel = 'Todos los países',
  placeholder = 'Seleccioná un país',
  disabled = false,
  id,
  className,
  ariaInvalid,
}: PaisSelectProps) {
  const { data: paises = [], isLoading, isError } = usePaisesQuery();

  const selectValue = value ? value : allowEmpty ? EMPTY_VALUE : '';

  return (
    <Select
      value={selectValue}
      onValueChange={(next) => {
        if (next === EMPTY_VALUE || !next) {
          onValueChange(undefined);
        } else {
          onValueChange(next);
        }
      }}
      disabled={disabled || isLoading || isError}
    >
      <SelectTrigger id={id} className={className} aria-invalid={ariaInvalid}>
        <SelectValue
          placeholder={
            isLoading
              ? 'Cargando países…'
              : isError
                ? 'Error al cargar países'
                : placeholder
          }
        />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty ? (
          <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem>
        ) : null}
        {paises.map((pais) => (
          <SelectItem key={pais.idPais} value={pais.idPais}>
            {pais.nombre} ({pais.idPais})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
