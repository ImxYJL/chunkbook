import { Link } from 'react-router';
import { PAGE_PATH } from '@/constants/paths';

export const NotFoundPage = () => (
  <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 pb-28">
    <p>없는 페이지예요.</p>
    <Link to={PAGE_PATH.home} className="text-[15px] text-muted underline">
      홈으로
    </Link>
  </main>
);
