import { z } from 'zod';

export const crearHistoriaSchema = z.object({
  idPaciente: z
    .number({
      required_error: 'Debe seleccionar un paciente.',
      invalid_type_error: 'Debe seleccionar un paciente.',
    })
    .int()
    .positive('Debe seleccionar un paciente.'),
  idMedico: z
    .number({
      required_error: 'Debe ingresar o seleccionar el médico tratante.',
      invalid_type_error: 'Debe ingresar o seleccionar el médico tratante.',
    })
    .int()
    .positive('Debe ingresar o seleccionar el médico tratante.'),
  idTurno: z
    .union([
      z
        .number()
        .int()
        .positive('El identificador del turno debe ser mayor a 0.'),
      z.null(),
    ])
    .optional(),
  diagnostico: z
    .string()
    .trim()
    .max(250, 'El diagnóstico no puede exceder los 250 caracteres.')
    .optional()
    .or(z.literal('')),
  observacion: z
    .string()
    .trim()
    .min(1, 'La observación clínica o evolución es obligatoria.')
    .min(10, 'La observación clínica debe contener al menos 10 caracteres.'),
});

export type CrearHistoriaFormValues = z.infer<typeof crearHistoriaSchema>;
