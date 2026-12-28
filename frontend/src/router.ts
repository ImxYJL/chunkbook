import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { GuestLayout } from '@/components/layout/GuestLayout';
import { PAGE_PATH } from '@/constants/paths';
import { ErrorPage } from '@/pages/Error';
import { HomePage } from '@/pages/Home';
import { LoginPage } from '@/pages/Login';
import { NotFoundPage } from '@/pages/NotFound';
import { SignupPage } from '@/pages/Signup';

export const router = createBrowserRouter([
  {
    ErrorBoundary: ErrorPage,
    children: [
      {
        Component: GuestLayout,
        children: [
          { path: PAGE_PATH.login, Component: LoginPage },
          { path: PAGE_PATH.signup, Component: SignupPage },
        ],
      },
      {
        Component: AppLayout,
        children: [{ path: PAGE_PATH.home, Component: HomePage }],
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
]);
