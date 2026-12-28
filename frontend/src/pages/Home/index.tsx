import { Button } from '@/components/common/Button';
import { useLogout } from '@/queries/authQueries';

export const HomePage = () => {
  const { mutate: logout, isPending } = useLogout();

  return (
    <>
      <header className="flex h-18 items-center justify-between px-6 pt-2">
        <h1 className="text-[25px] font-bold tracking-[-0.03em]">홈</h1>
        <Button variant="text" onClick={() => logout()} disabled={isPending}>
          로그아웃
        </Button>
      </header>
      <main className="px-6 text-muted">지문 화면을 만들고 있어요.</main>
    </>
  );
};
