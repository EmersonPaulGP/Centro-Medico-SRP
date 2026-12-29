export {
  createHistoriaApi,
  getHistoriaByIdApi,
  getHistoriaPacienteApi,
} from '@/features/historias/api/historias-api';
export {
  historiaKeys,
  useCreateHistoriaMutation,
  useHistoriaDetailQuery,
  useHistoriaPacienteQuery,
} from '@/features/historias/hooks/use-historias';
export {
  crearHistoriaSchema,
  type CrearHistoriaFormValues,
} from '@/features/historias/schemas/historia-schema';
export type {
  CrearHistoriaDto,
  HistoriaDetalleDto,
  HistoriaFiltroDto,
} from '@/features/historias/types/historias';
export { HistoriaDetailDrawer } from '@/features/historias/components/HistoriaDetailDrawer';
export { HistoriaTimeline } from '@/features/historias/components/HistoriaTimeline';
export { PacienteHistoriaTab } from '@/features/historias/components/PacienteHistoriaTab';
export { RegistrarEvolucionDialog } from '@/features/historias/components/RegistrarEvolucionDialog';
export { HistoriasPage } from '@/features/historias/pages/HistoriasPage';
