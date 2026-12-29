import { useMutation } from '@tanstack/react-query';
import { loginApi } from '@/features/auth/api/auth-api';
import { useAuthStore } from '@/features/auth/store/auth-store';

export function useLoginMutation() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (data) => {
      setSession(data);
    },
  });
}
