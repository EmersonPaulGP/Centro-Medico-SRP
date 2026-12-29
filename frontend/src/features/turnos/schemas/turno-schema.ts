import { isValid, parseISO } from 'date-fns';
import { z } from 'zod';

const MIN_TURNO_DATE = new Date(2000, 0, 1, 0, 0, 0);

function isValidTurnoDateTime(value: string): boolean {
  if (!value.trim()) {
    return false;
  }
  const normalized = value.length === 16 ? `${value}:00` : value;
  const parsed = parseISO(normalized);
  return isValid(parsed) && parsed.getTime() > MIN_TURNO_DATE.getTime();
}

export const agendarTurnoSchema = z.object({
  idPaciente: z
    .number({
      required_error: 'Debe seleccionar un paciente.',
      invalid_type_error: 'Debe seleccionar un paciente.',
    })
    .int()
    .positive('Debe seleccionar un paciente.'),
  idMedico: z
    .number({
      required_error: 'Debe seleccionar un médico.',
      invalid_type_error: 'Debe seleccionar un médico.',
    })
    .int()
    .positive('Debe seleccionar un médico.'),
  fechaTurno: z
    .string()
    .min(1, 'La fecha del turno es obligatoria.')
    .refine(isValidTurnoDateTime, {
      message: 'La fecha del turno no es válida.',
    }),
  observacion: z
    .string()
    .trim()
    .max(1000, 'La observación no puede exceder los 1000 caracteres.')
    .optional()
    .or(z.literal('')),
});

export type AgendarTurnoFormValues = z.infer<typeof agendarTurnoSchema>;

export const actualizarEstadoTurnoSchema = z.object({
  nuevoEstado: z
    .number({
      required_error: 'Debe seleccionar un estado.',
      invalid_type_error: 'Debe seleccionar un estado.',
    })
    .int()
    .min(0, 'El estado de turno ingresado no es válido (debe estar entre 0 y 6).')
    .max(6, 'El estado de turno ingresado no es válido (debe estar entre 0 y 6).'),
  observacion: z
    .string()
    .trim()
    .max(1000, 'La observación no puede exceder los 1000 caracteres.')
    .optional()
    .or(z.literal('')),
});

export type ActualizarEstadoTurnoFormValues = z.infer<
  typeof actualizarEstadoTurnoSchema
>;

export const cancelarTurnoSchema = z.object({
  motivoCancelacion: z
    .string()
    .trim()
    .min(1, 'El motivo de cancelación es obligatorio.')
    .min(5, 'El motivo de cancelación debe tener al menos 5 caracteres.')
    .max(500, 'El motivo de cancelación no puede exceder los 500 caracteres.'),
});

export type CancelarTurnoFormValues = z.infer<typeof cancelarTurnoSchema>;
