import { Link } from 'react-router';
import { PAGE_PATH } from '@/constants/paths';

export const NotFoundPage = () => (
  <main className="flex flex-col items-center gap-6 px-6 pt-[32dvh]">
    <p>없는 페이지예요.</p>
    <Link to={PAGE_PATH.home} className="text-[15px] text-muted underline">
      홈으로
    </Link>
  </main>
);
