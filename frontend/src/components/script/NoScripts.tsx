import { Link } from 'react-router';
import { getButtonStyles } from '@/components/common/buttonStyles';
import { PAGE_PATH } from '@/constants/paths';

export const NoScripts = () => (
  <div className="flex flex-col items-center gap-6 pt-28">
    <p className="text-muted">아직 지문이 없어요.</p>
    <Link to={PAGE_PATH.script.new} className={getButtonStyles('primary')}>
      지문 추가
    </Link>
  </div>
);
