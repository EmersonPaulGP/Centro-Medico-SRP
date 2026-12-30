import { z } from 'zod';
import { ROLES } from '@/lib/constants';

/**
 * Esquema Zod espejo de RegistroUsuarioValidator.cs + confirmación de contraseña en cliente.
 */
export const registroUsuarioSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, 'El nombre es obligatorio.')
      .max(50, 'El nombre no puede superar los 50 caracteres.'),
    apellido: z
      .string()
      .trim()
      .min(1, 'El apellido es obligatorio.')
      .max(50, 'El apellido no puede superar los 50 caracteres.'),
    email: z
      .string()
      .trim()
      .min(1, 'El correo electrónico es obligatorio.')
      .email('El correo electrónico no tiene un formato válido.')
      .max(100, 'El correo electrónico no puede superar los 100 caracteres.'),
    password: z
      .string()
      .min(1, 'La contraseña es obligatoria.')
      .min(6, 'La contraseña debe tener al menos 6 caracteres.'),
    confirmPassword: z.string().min(1, 'Confirmá la contraseña.'),
    rol: z.enum([ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA, ROLES.MEDICO], {
      required_error: 'El rol es obligatorio.',
      invalid_type_error: 'El rol seleccionado no es válido.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

export type RegistroUsuarioFormValues = z.infer<typeof registroUsuarioSchema>;
