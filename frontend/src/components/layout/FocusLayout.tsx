import { Outlet } from 'react-router';
import { NavBar } from './NavBar';

/** 글쓰기처럼 한 가지 일에 화면을 넓게 쓰는 틀. 모바일에서는 메뉴를 숨긴다. */
export const FocusLayout = () => (
  <>
    <NavBar className="max-lg:hidden" />
    <div className="lg:pl-20">
      <Outlet />
    </div>
  </>
);
