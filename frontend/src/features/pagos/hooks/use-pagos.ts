import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import {
  getComprobantePagoApi,
  getPagoByIdApi,
  listPagosApi,
  listPagosByPacienteApi,
  registrarPagoApi,
} from '@/features/pagos/api/pagos-api';
import type { PagoFiltroDto } from '@/features/pagos/types/pagos';

export const pagoKeys = {
  all: ['pagos'] as const,
  lists: () => [...pagoKeys.all, 'list'] as const,
  list: (filtro: PagoFiltroDto) => [...pagoKeys.lists(), filtro] as const,
  byPacienteRoot: (idPaciente: number) =>
    [...pagoKeys.all, 'paciente', idPaciente] as const,
  byPaciente: (idPaciente: number, filtro: PagoFiltroDto) =>
    [...pagoKeys.byPacienteRoot(idPaciente), filtro] as const,
  details: () => [...pagoKeys.all, 'detail'] as const,
  detail: (id: number) => [...pagoKeys.details(), id] as const,
  comprobantes: () => [...pagoKeys.all, 'comprobante'] as const,
  comprobante: (id: number) => [...pagoKeys.comprobantes(), id] as const,
};

export function usePagosQuery(
  filtro: PagoFiltroDto = {},
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: pagoKeys.list(filtro),
    queryFn: () => listPagosApi(filtro),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function usePagosPacienteQuery(
  idPaciente: number,
  filtro: PagoFiltroDto = {},
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: pagoKeys.byPaciente(idPaciente, filtro),
    queryFn: () => listPagosByPacienteApi(idPaciente, filtro),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(idPaciente) &&
      idPaciente > 0 &&
      (options?.enabled ?? true),
  });
}

export function usePagoDetailQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: pagoKeys.detail(id),
    queryFn: () => getPagoByIdApi(id),
    staleTime: 60_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(id) &&
      id > 0 &&
      (options?.enabled ?? true),
  });
}

export function useComprobantePagoQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: pagoKeys.comprobante(id),
    queryFn: () => getComprobantePagoApi(id),
    staleTime: 60_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(id) &&
      id > 0 &&
      (options?.enabled ?? true),
  });
}

export function useRegistrarPagoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registrarPagoApi,
    onSuccess: async (created) => {
      queryClient.setQueryData(pagoKeys.detail(created.idPago), created);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: pagoKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });
}
