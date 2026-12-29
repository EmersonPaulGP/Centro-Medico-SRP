import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import { turnoKeys } from '@/features/turnos/hooks/use-turnos';
import {
  createHistoriaApi,
  getHistoriaByIdApi,
  getHistoriaPacienteApi,
} from '@/features/historias/api/historias-api';
import type { HistoriaFiltroDto } from '@/features/historias/types/historias';

export const historiaKeys = {
  all: ['historias'] as const,
  byPacienteRoot: (idPaciente: number) =>
    [...historiaKeys.all, 'paciente', idPaciente] as const,
  byPaciente: (idPaciente: number, filtro: HistoriaFiltroDto) =>
    [...historiaKeys.byPacienteRoot(idPaciente), filtro] as const,
  details: () => [...historiaKeys.all, 'detail'] as const,
  detail: (id: number) => [...historiaKeys.details(), id] as const,
};

export function useHistoriaPacienteQuery(
  idPaciente: number,
  filtro: HistoriaFiltroDto = {},
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: historiaKeys.byPaciente(idPaciente, filtro),
    queryFn: () => getHistoriaPacienteApi(idPaciente, filtro),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(idPaciente) &&
      idPaciente > 0 &&
      (options?.enabled ?? true),
  });
}

export function useHistoriaDetailQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: historiaKeys.detail(id),
    queryFn: () => getHistoriaByIdApi(id),
    staleTime: 60_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(id) &&
      id > 0 &&
      (options?.enabled ?? true),
  });
}

export function useCreateHistoriaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createHistoriaApi,
    onSuccess: async (created) => {
      queryClient.setQueryData(
        historiaKeys.detail(created.idHistoria),
        created,
      );

      const invalidations: Promise<void>[] = [
        queryClient.invalidateQueries({ queryKey: historiaKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ];

      if (created.idTurno) {
        invalidations.push(
          queryClient.invalidateQueries({ queryKey: turnoKeys.all }),
        );
      }

      await Promise.all(invalidations);
    },
  });
}
