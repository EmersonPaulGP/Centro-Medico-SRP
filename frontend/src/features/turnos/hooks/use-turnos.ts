import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import {
  agendarTurnoApi,
  cambiarEstadoTurnoApi,
  cancelarTurnoApi,
  getTurnoByIdApi,
  listTurnosApi,
} from '@/features/turnos/api/turnos-api';
import type {
  ActualizarEstadoTurnoDto,
  CancelarTurnoDto,
  TurnoFiltroAgendaDto,
} from '@/features/turnos/types/turnos';

export const turnoKeys = {
  all: ['turnos'] as const,
  lists: () => [...turnoKeys.all, 'list'] as const,
  list: (filtro: TurnoFiltroAgendaDto) => [...turnoKeys.lists(), filtro] as const,
  details: () => [...turnoKeys.all, 'detail'] as const,
  detail: (id: number) => [...turnoKeys.details(), id] as const,
};

export function useTurnosQuery(
  filtro: TurnoFiltroAgendaDto = {},
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: turnoKeys.list(filtro),
    queryFn: () => listTurnosApi(filtro),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function useTurnoDetailQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: turnoKeys.detail(id),
    queryFn: () => getTurnoByIdApi(id),
    staleTime: 30_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(id) &&
      id > 0 &&
      (options?.enabled ?? true),
  });
}

export function useAgendarTurnoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: agendarTurnoApi,
    onSuccess: async (created) => {
      queryClient.setQueryData(turnoKeys.detail(created.idTurno), created);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: turnoKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });
}

export function useCambiarEstadoTurnoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ActualizarEstadoTurnoDto;
    }) => cambiarEstadoTurnoApi(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(turnoKeys.detail(updated.idTurno), updated);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: turnoKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });
}

export function useCancelarTurnoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CancelarTurnoDto }) =>
      cancelarTurnoApi(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(turnoKeys.detail(updated.idTurno), updated);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: turnoKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });
}
