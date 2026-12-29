import { z } from 'zod';
import { METODOS_PAGO } from '@/lib/constants';

export const registrarPagoSchema = z.object({
  idPaciente: z
    .number({
      required_error: 'Debe seleccionar un paciente.',
      invalid_type_error: 'Debe seleccionar un paciente.',
    })
    .int()
    .positive('Debe seleccionar un paciente.'),
  idTurno: z
    .union([
      z
        .number()
        .int()
        .positive('El identificador del turno debe ser mayor a cero.'),
      z.null(),
    ])
    .optional(),
  idConcepto: z
    .number({
      required_error: 'Debe seleccionar un concepto de pago.',
      invalid_type_error: 'Debe seleccionar un concepto de pago.',
    })
    .int()
    .min(1, 'Debe seleccionar un concepto de pago.'),
  monto: z
    .number({
      required_error: 'El monto a cobrar debe ser estrictamente mayor a cero',
      invalid_type_error: 'El monto a cobrar debe ser estrictamente mayor a cero',
    })
    .finite('Ingresá un monto numérico válido.')
    .gt(0, 'El monto a cobrar debe ser estrictamente mayor a cero'),
  metodoPago: z.enum(METODOS_PAGO, {
    errorMap: () => ({ message: 'Seleccione un método de pago válido.' }),
  }),
  observacion: z
    .string()
    .trim()
    .max(1000, 'La observación no debe superar los 1000 caracteres.')
    .optional()
    .or(z.literal('')),
});

export type RegistrarPagoFormValues = z.infer<typeof registrarPagoSchema>;
