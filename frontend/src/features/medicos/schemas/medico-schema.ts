import { z } from 'zod';

/**
 * Esquemas Zod espejo exacto de:
 * - AsignarEspecialidadValidator.cs
 * - CrearMedicoValidator.cs
 * - ActualizarMedicoValidator.cs
 */
export const asignarEspecialidadSchema = z.object({
  idEspecialidad: z
    .number({ invalid_type_error: 'Seleccioná una especialidad médica.' })
    .int('El identificador de la especialidad debe ser un número entero.')
    .min(1, 'Seleccioná una especialidad médica.'),
  descripcion: z
    .string()
    .trim()
    .max(
      100,
      'La descripción de la especialidad asignada no puede superar 100 caracteres.',
    )
    .optional()
    .or(z.literal('')),
});

export type AsignarEspecialidadFormValues = z.infer<
  typeof asignarEspecialidadSchema
>;

const optionalEmailSchema = z
  .string()
  .trim()
  .max(150, 'El correo electrónico no puede exceder 150 caracteres.')
  .refine(
    (val) => !val || z.string().email().safeParse(val).success,
    'El correo electrónico no tiene un formato válido.',
  )
  .optional()
  .or(z.literal(''));

export const crearMedicoSchema = z.object({
  matricula: z
    .string()
    .trim()
    .min(1, 'La matrícula profesional es obligatoria.')
    .max(30, 'La matrícula no puede exceder 30 caracteres.'),
  dni: z
    .string()
    .trim()
    .min(1, 'El documento de identidad (DNI) es obligatorio.')
    .max(20, 'El DNI no puede exceder 20 caracteres.'),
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
  telefono: z
    .string()
    .trim()
    .max(25, 'El teléfono no puede exceder 25 caracteres.')
    .optional()
    .or(z.literal('')),
  email: optionalEmailSchema,
  especialidades: z
    .array(asignarEspecialidadSchema)
    .min(1, 'Debe asignar al menos una especialidad al médico.')
    .refine(
      (items) => {
        const ids = items.map((i) => i.idEspecialidad).filter((id) => id > 0);
        return new Set(ids).size === ids.length;
      },
      'No se puede repetir la misma especialidad.',
    ),
});

export type CrearMedicoFormValues = z.infer<typeof crearMedicoSchema>;

export const actualizarMedicoSchema = z.object({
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
  telefono: z
    .string()
    .trim()
    .max(25, 'El teléfono no puede exceder 25 caracteres.')
    .optional()
    .or(z.literal('')),
  email: optionalEmailSchema,
});

export type ActualizarMedicoFormValues = z.infer<typeof actualizarMedicoSchema>;

export const reemplazarEspecialidadesSchema = z.object({
  especialidades: z
    .array(asignarEspecialidadSchema)
    .min(1, 'Debe asignar al menos una especialidad médica al médico.')
    .refine(
      (items) => {
        const ids = items.map((i) => i.idEspecialidad).filter((id) => id > 0);
        return new Set(ids).size === ids.length;
      },
      'No se puede repetir la misma especialidad.',
    ),
});

export type ReemplazarEspecialidadesFormValues = z.infer<
  typeof reemplazarEspecialidadesSchema
>;
