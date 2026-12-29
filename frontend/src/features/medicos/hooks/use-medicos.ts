import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import {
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
import type {
  ActualizarMedicoDto,
  AsignarEspecialidadDto,
  MedicoFiltroDto,
} from '@/features/medicos/types/medicos';

export const medicoKeys = {
  all: ['medicos'] as const,
  lists: () => [...medicoKeys.all, 'list'] as const,
  list: (filtro: MedicoFiltroDto) => [...medicoKeys.lists(), filtro] as const,
  details: () => [...medicoKeys.all, 'detail'] as const,
  detail: (id: number) => [...medicoKeys.details(), id] as const,
};

export function useMedicosQuery(
  filtro: MedicoFiltroDto = {},
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: medicoKeys.list(filtro),
    queryFn: () => listMedicosApi(filtro),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function useMedicoDetailQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: medicoKeys.detail(id),
    queryFn: () => getMedicoByIdApi(id),
    staleTime: 30_000,
    enabled: isAuthenticated && Number.isInteger(id) && id > 0 && (options?.enabled ?? true),
  });
}

export function useCreateMedicoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMedicoApi,
    onSuccess: async (created) => {
      queryClient.setQueryData(medicoKeys.detail(created.idMedico), created);
      await queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
    },
  });
}

export function useUpdateMedicoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ActualizarMedicoDto;
    }) => updateMedicoApi(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(medicoKeys.detail(updated.idMedico), updated);
      await queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
    },
  });
}

export function useToggleMedicoEstadoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, activo }: { id: number; activo: boolean }) =>
      toggleMedicoEstadoApi(id, activo),
    onSuccess: async (_res, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: medicoKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: medicoKeys.detail(id) }),
      ]);
    },
  });
}

export function useBajaMedicoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => bajaMedicoApi(id),
    onSuccess: async (_res, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: medicoKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: medicoKeys.detail(id) }),
      ]);
    },
  });
}

export function useAsignarEspecialidadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: AsignarEspecialidadDto;
    }) => asignarEspecialidadApi(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(medicoKeys.detail(updated.idMedico), updated);
      await queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
    },
  });
}

export function useReemplazarEspecialidadesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      especialidades,
    }: {
      id: number;
      especialidades: AsignarEspecialidadDto[];
    }) => reemplazarEspecialidadesApi(id, especialidades),
    onSuccess: async (updated) => {
      queryClient.setQueryData(medicoKeys.detail(updated.idMedico), updated);
      await queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
    },
  });
}

export function useRemoverEspecialidadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      idEspecialidad,
    }: {
      id: number;
      idEspecialidad: number;
    }) => removerEspecialidadApi(id, idEspecialidad),
    onSuccess: async (updated) => {
      queryClient.setQueryData(medicoKeys.detail(updated.idMedico), updated);
      await queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
    },
  });
}
