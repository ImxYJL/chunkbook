import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { FocusLayout } from '@/components/layout/FocusLayout';
import { GuestLayout } from '@/components/layout/GuestLayout';
import { NavLayout } from '@/components/layout/NavLayout';
import { PAGE_PATH } from '@/constants/paths';
import { CardPlayPage } from '@/pages/CardPlay';
import { CardScriptsPage } from '@/pages/CardScripts';
import { CardStartPage } from '@/pages/CardStart';
import { ErrorPage } from '@/pages/Error';
import { ExpressionListPage } from '@/pages/ExpressionList';
import { FoundExpressionsPage } from '@/pages/FoundExpressions';
import { HomePage } from '@/pages/Home';
import { LoginPage } from '@/pages/Login';
import { NotFoundPage } from '@/pages/NotFound';
import { ScriptDetailPage } from '@/pages/ScriptDetail';
import { ScriptEditPage, ScriptNewPage } from '@/pages/ScriptEditor';
import { ScriptListPage } from '@/pages/ScriptList';
import { SignupPage } from '@/pages/Signup';

const guestRoutes = {
  Component: GuestLayout,
  children: [
    { path: PAGE_PATH.login, Component: LoginPage },
    { path: PAGE_PATH.signup, Component: SignupPage },
  ],
};

const navRoutes = {
  Component: NavLayout,
  children: [
    {
      // 바깥에도 ErrorPage가 있지만, 여기 한 번 더 두면 에러가 나도 메뉴가 남는다
      ErrorBoundary: ErrorPage,
      children: [
        { path: PAGE_PATH.home, Component: HomePage },
        { path: PAGE_PATH.script.list, Component: ScriptListPage },
        { path: PAGE_PATH.script.detail(':id'), Component: ScriptDetailPage },
        { path: PAGE_PATH.expression.list, Component: ExpressionListPage },
        { path: PAGE_PATH.card.start, Component: CardStartPage },
      ],
    },
  ],
};

const focusRoutes = {
  Component: FocusLayout,
  children: [
    { path: PAGE_PATH.script.new, Component: ScriptNewPage },
    { path: PAGE_PATH.script.edit(':id'), Component: ScriptEditPage },
    {
      path: PAGE_PATH.script.foundExpressions(':id'),
      Component: FoundExpressionsPage,
    },
    { path: PAGE_PATH.card.scripts, Component: CardScriptsPage },
  ],
};

// 플래시카드는 메뉴 없이 화면 전체를 쓴다
const cardPlayRoute = { path: PAGE_PATH.card.play, Component: CardPlayPage };

export const router = createBrowserRouter([
  {
    ErrorBoundary: ErrorPage,
    children: [
      guestRoutes,
      { Component: AppLayout, children: [navRoutes, focusRoutes, cardPlayRoute] },
      { path: '*', Component: NotFoundPage },
    ],
  },
]);
