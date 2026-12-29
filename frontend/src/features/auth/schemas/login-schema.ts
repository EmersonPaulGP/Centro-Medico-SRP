import { z } from 'zod';

/**
 * Esquema Zod espejo de LoginRequestValidator.cs en el backend.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio.')
    .email('El correo electrónico no tiene un formato válido.')
    .max(100, 'El correo electrónico no puede superar los 100 caracteres.'),
  password: z.string().min(1, 'La contraseña es obligatoria.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
