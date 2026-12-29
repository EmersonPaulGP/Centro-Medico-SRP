import { z } from 'zod';

/**
 * Esquema Zod espejo de CrearEspecialidadValidator.cs en el backend.
 */
export const especialidadSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre de la especialidad es obligatorio.')
    .max(60, 'El nombre de la especialidad no puede exceder 60 caracteres.'),
  descripcion: z
    .string()
    .trim()
    .max(200, 'La descripción no puede exceder 200 caracteres.')
    .optional()
    .or(z.literal('')),
});

export type EspecialidadFormValues = z.infer<typeof especialidadSchema>;
