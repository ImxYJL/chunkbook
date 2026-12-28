import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router/dom';
import { Toast } from '@/components/common/Toast';
import { queryClient } from '@/lib/queryClient';
import { router } from '@/router';

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
    <Toast />
  </QueryClientProvider>
);
