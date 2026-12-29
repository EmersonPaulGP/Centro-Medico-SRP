import { z } from 'zod';
import { GRUPOS_SANGUINEOS } from '@/lib/constants';
import { toDateOnlyString } from '@/lib/date';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(value: string): boolean {
  if (!DATE_ONLY_REGEX.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const candidate = new Date(Date.UTC(year, month - 1, day));
  return (
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day
  );
}

/**
 * Esquemas Zod espejo exacto de:
 * - CrearPacienteValidator.cs
 * - ActualizarPacienteValidator.cs
 * - GuardarPacienteInfoValidator.cs
 */
export const pacienteBaseSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio.')
    .max(50, 'El nombre no puede exceder 50 caracteres.'),
  apellido: z
    .string()
    .trim()
    .min(1, 'El apellido es obligatorio.')
    .max(50, 'El apellido no puede exceder 50 caracteres.'),
  fNacimiento: z
    .string()
    .trim()
    .min(1, 'La fecha de nacimiento es obligatoria.')
    .refine(isValidCalendarDate, 'La fecha de nacimiento no es válida.')
    .refine(
      (val) => val > '1900-01-01',
      'La fecha de nacimiento no es válida.',
    )
    .refine(
      (val) => val < toDateOnlyString(new Date()),
      'La fecha de nacimiento debe ser una fecha pasada.',
    ),
  domicilio: z
    .string()
    .trim()
    .min(1, 'El domicilio es obligatorio.')
    .max(150, 'El domicilio no puede exceder 150 caracteres.'),
  idPais: z
    .string()
    .trim()
    .min(1, 'El código de país es obligatorio.')
    .length(
      3,
      'El código de país debe tener exactamente 3 caracteres (norma ISO-3).',
    ),
  telefono: z
    .string()
    .trim()
    .max(25, 'El teléfono no puede exceder 25 caracteres.')
    .optional()
    .or(z.literal('')),
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio.')
    .max(150, 'El correo electrónico no puede exceder 150 caracteres.')
    .email('El correo electrónico no tiene un formato válido.'),
  observacion: z
    .string()
    .trim()
    .max(1000, 'Las observaciones no pueden exceder 1000 caracteres.')
    .optional()
    .or(z.literal('')),
});

export const crearPacienteSchema = pacienteBaseSchema.extend({
  dni: z
    .string()
    .trim()
    .min(1, 'El documento de identidad (DNI) es obligatorio.')
    .max(20, 'El DNI no puede exceder 20 caracteres.'),
});

export type CrearPacienteFormValues = z.infer<typeof crearPacienteSchema>;
export type ActualizarPacienteFormValues = z.infer<typeof pacienteBaseSchema>;

export const pacienteInfoSchema = z.object({
  diabetico: z.boolean(),
  implantes: z.boolean(),
  alergias: z
    .string()
    .trim()
    .max(500, 'Las alergias no pueden exceder los 500 caracteres.')
    .optional()
    .or(z.literal('')),
  grupoSanguineo: z
    .enum(GRUPOS_SANGUINEOS, {
      errorMap: () => ({
        message: 'El grupo sanguíneo ingresado no es válido.',
      }),
    })
    .optional()
    .or(z.literal('')),
});

export type PacienteInfoFormValues = z.infer<typeof pacienteInfoSchema>;
