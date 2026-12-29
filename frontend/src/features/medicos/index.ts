export {
  asignarEspecialidadApi,
  bajaMedicoApi,
  createMedicoApi,
  getMedicoByIdApi,
  listMedicosApi,
  reemplazarEspecialidadesApi,
  removerEspecialidadApi,
  toggleMedicoEstadoApi,
  updateMedicoApi,
} from '@/features/medicos/api/medicos-api';
export {
  medicoKeys,
  useAsignarEspecialidadMutation,
  useBajaMedicoMutation,
  useCreateMedicoMutation,
  useMedicoDetailQuery,
  useMedicosQuery,
  useReemplazarEspecialidadesMutation,
  useRemoverEspecialidadMutation,
  useToggleMedicoEstadoMutation,
  useUpdateMedicoMutation,
} from '@/features/medicos/hooks/use-medicos';
export {
  actualizarMedicoSchema,
  asignarEspecialidadSchema,
  crearMedicoSchema,
  reemplazarEspecialidadesSchema,
  type ActualizarMedicoFormValues,
  type AsignarEspecialidadFormValues,
  type CrearMedicoFormValues,
  type ReemplazarEspecialidadesFormValues,
} from '@/features/medicos/schemas/medico-schema';
export type {
  ActualizarMedicoDto,
  AsignarEspecialidadDto,
  CambiarEstadoMedicoDto,
  CambiarEstadoMedicoResponseDto,
  CrearMedicoDto,
  EspecialidadAsignadaDto,
  MedicoDetalleDto,
  MedicoFiltroDto,
} from '@/features/medicos/types/medicos';
export { MedicoEspecialidadesCard } from '@/features/medicos/components/MedicoEspecialidadesCard';
export { MedicoFormDialog } from '@/features/medicos/components/MedicoFormDialog';
export { MedicoSelect } from '@/features/medicos/components/MedicoSelect';
export { MedicoDetailPage } from '@/features/medicos/pages/MedicoDetailPage';
export { MedicosListPage } from '@/features/medicos/pages/MedicosListPage';
