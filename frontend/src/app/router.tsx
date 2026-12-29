import { createBrowserRouter } from 'react-router-dom';
import { SetupStatusPage } from '@/app/SetupStatusPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <SetupStatusPage />,
  },
]);
