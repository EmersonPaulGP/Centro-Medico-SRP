import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import {
  bajaPacienteApi,
  createPacienteApi,
  getPacienteByDniApi,
  getPacienteByIdApi,
  getPacienteInfoApi,
  listPacientesApi,
  savePacienteInfoApi,
  togglePacienteEstadoApi,
  updatePacienteApi,
} from '@/features/pacientes/api/pacientes-api';
import type {
  ActualizarPacienteDto,
  GuardarPacienteInfoDto,
  PacienteFiltroDto,
} from '@/features/pacientes/types/pacientes';

export const pacienteKeys = {
  all: ['pacientes'] as const,
  lists: () => [...pacienteKeys.all, 'list'] as const,
  list: (filtro: PacienteFiltroDto) =>
    [...pacienteKeys.lists(), filtro] as const,
  details: () => [...pacienteKeys.all, 'detail'] as const,
  detail: (id: number) => [...pacienteKeys.details(), id] as const,
  antecedentes: (id: number) =>
    [...pacienteKeys.detail(id), 'antecedentes'] as const,
};

export function usePacientesQuery(
  filtro: PacienteFiltroDto = {},
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: pacienteKeys.list(filtro),
    queryFn: () => listPacientesApi(filtro),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function usePacienteDetailQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: pacienteKeys.detail(id),
    queryFn: () => getPacienteByIdApi(id),
    staleTime: 30_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(id) &&
      id > 0 &&
      (options?.enabled ?? true),
  });
}

export function useBuscarPacientePorDniMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dni: string) => getPacienteByDniApi(dni),
    onSuccess: (paciente) => {
      queryClient.setQueryData(
        pacienteKeys.detail(paciente.idPaciente),
        paciente,
      );
    },
  });
}

export function useCreatePacienteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPacienteApi,
    onSuccess: async (created) => {
      queryClient.setQueryData(pacienteKeys.detail(created.idPaciente), created);
      await queryClient.invalidateQueries({ queryKey: pacienteKeys.lists() });
    },
  });
}

export function useUpdatePacienteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ActualizarPacienteDto;
    }) => updatePacienteApi(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(pacienteKeys.detail(updated.idPaciente), updated);
      await queryClient.invalidateQueries({ queryKey: pacienteKeys.lists() });
    },
  });
}

export function useTogglePacienteEstadoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, activo }: { id: number; activo: boolean }) =>
      togglePacienteEstadoApi(id, activo),
    onSuccess: async (_res, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: pacienteKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: pacienteKeys.detail(id) }),
      ]);
    },
  });
}

export function useBajaPacienteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => bajaPacienteApi(id),
    onSuccess: async (_res, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: pacienteKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: pacienteKeys.detail(id) }),
      ]);
    },
  });
}

export function usePacienteInfoQuery(
  idPaciente: number,
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: pacienteKeys.antecedentes(idPaciente),
    queryFn: () => getPacienteInfoApi(idPaciente),
    staleTime: 30_000,
    enabled:
      isAuthenticated &&
      Number.isInteger(idPaciente) &&
      idPaciente > 0 &&
      (options?.enabled ?? true),
  });
}

export function useSavePacienteInfoMutation(idPaciente: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GuardarPacienteInfoDto) =>
      savePacienteInfoApi(idPaciente, payload),
    onSuccess: async (saved) => {
      queryClient.setQueryData(pacienteKeys.antecedentes(idPaciente), saved);
      await queryClient.invalidateQueries({
        queryKey: pacienteKeys.antecedentes(idPaciente),
      });
    },
  });
}
