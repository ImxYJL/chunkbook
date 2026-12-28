import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  /** 제목 오른쪽에 놓을 버튼 */
  children?: ReactNode;
};

/** 메뉴에서 바로 가는 화면(홈, 지문)의 제목 줄. */
export const PageHeader = ({ title, children }: PageHeaderProps) => (
  <header className="flex h-18 items-center justify-between pt-2 lg:h-auto lg:pt-10 lg:pb-3">
    <h1 className="text-[25px] font-bold tracking-[-0.03em]">{title}</h1>
    {children}
  </header>
);
