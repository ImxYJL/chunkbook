import { Outlet } from 'react-router';
import { NavBar } from './NavBar';

/** 메뉴가 항상 보이는 화면의 틀. */
export const NavLayout = () => (
  <>
    <NavBar />
    <div className="pb-16 lg:pb-0 lg:pl-20">
      <Outlet />
    </div>
  </>
);
