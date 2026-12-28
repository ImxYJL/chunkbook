import { BookOpen, FileText, GalleryVerticalEnd, House } from 'lucide-react';
import { NavLink } from 'react-router';
import { PAGE_PATH } from '@/constants/paths';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { path: PAGE_PATH.home, label: '홈', Icon: House },
  { path: PAGE_PATH.script.list, label: '지문', Icon: FileText },
  { path: PAGE_PATH.expression.list, label: '단어장', Icon: BookOpen },
  { path: PAGE_PATH.card.start, label: '카드', Icon: GalleryVerticalEnd },
];

type NavBarProps = {
  className?: string;
};

/** 모바일에서는 화면 아래, PC에서는 왼쪽에 붙는 메뉴. */
export const NavBar = ({ className }: NavBarProps) => (
  <nav
    className={cn(
      'fixed inset-x-0 bottom-0 z-10 flex h-16 border-t border-border bg-background',
      'lg:inset-y-0 lg:right-auto lg:h-auto lg:w-20 lg:flex-col lg:items-center lg:gap-3 lg:border-t-0 lg:border-r lg:pt-6',
      className,
    )}
  >
    {NAV_ITEMS.map(({ path, label, Icon }) => (
      <NavLink
        key={path}
        to={path}
        end={path === PAGE_PATH.home}
        aria-label={label}
        className="group flex flex-1 items-center justify-center text-nav aria-[current=page]:text-foreground lg:size-13 lg:flex-none lg:rounded-lg lg:hover:bg-hover"
      >
        <Icon className="size-[25px] group-aria-[current=page]:stroke-[2.2]" />
      </NavLink>
    ))}
  </nav>
);
