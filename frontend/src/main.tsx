import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { router } from '@/app/router';
import { AuthBootstrap, setupAuthInterceptors } from '@/features/auth';
import '@/index.css';

setupAuthInterceptors(() => {
  const current = router.state.location;
  const isAlreadyOnExpiredLogin =
    current.pathname === '/login' &&
    new URLSearchParams(current.search).get('expired') === '1';

  if (!isAlreadyOnExpiredLogin) {
    void router.navigate('/login?expired=1', { replace: true });
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <AuthBootstrap>
        <RouterProvider router={router} />
      </AuthBootstrap>
    </AppProviders>
  </StrictMode>,
);
