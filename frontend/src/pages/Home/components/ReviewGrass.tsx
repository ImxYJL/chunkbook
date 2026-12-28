import { cn } from '@/lib/cn';
import type { DailyReview } from '@/types/home';

const DARK_COUNT = 20; // 이만큼 넘긴 날부터 진하게 칠한다
const MOBILE_DAYS = 28; // 모바일은 좁아서 최근 4주만 보여 준다

const getColor = (count: number) => {
  if (count >= DARK_COUNT) return 'bg-grass-dark';
  if (count > 0) return 'bg-grass-light';
  return 'bg-grass-none';
};

type ReviewGrassProps = {
  days: DailyReview[];
};

/** 날마다 카드를 얼마나 넘겼는지 보여 주는 잔디. 마지막 칸이 오늘이다. */
export const ReviewGrass = ({ days }: ReviewGrassProps) => (
  <>
    <span className="sr-only">
      최근 {days.length / 7}주 동안 {days.filter(({ count }) => count > 0).length}일
      복습했어요.
    </span>
    <div
      aria-hidden
      className="grid grid-cols-14 gap-[5px] lg:grid-cols-28 lg:gap-1.5"
    >
      {days.map(({ date, count }, index) => (
        <span
          key={date}
          className={cn(
            'aspect-square rounded-[3px]',
            getColor(count),
            index < days.length - MOBILE_DAYS && 'max-lg:hidden',
          )}
        />
      ))}
    </div>
  </>
);
