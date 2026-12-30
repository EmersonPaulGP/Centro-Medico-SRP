import { useMutation } from '@tanstack/react-query';
import { registrarUsuarioApi } from '@/features/usuarios/api/usuarios-api';

export function useRegistrarUsuarioMutation() {
  return useMutation({
    mutationFn: registrarUsuarioApi,
  });
}
