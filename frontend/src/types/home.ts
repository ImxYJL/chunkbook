import type { Expression } from './expression';
import type { Script } from './script';

/** 하루 동안 플래시카드를 넘긴 횟수. 잔디 한 칸이다. */
export type DailyReview = {
  /** 한국 날짜. 예: '2026-12-28' */
  date: string;
  count: number;
};

export type HomeExpression = Pick<Expression, 'id' | 'textEn' | 'meaningKo'>;

export type Home = {
  /** 오늘까지 56일. 날짜순이고 빠진 날이 없다. */
  dailyReviews: DailyReview[];
  sentences: HomeExpression[];
  expressions: HomeExpression[];
  scripts: Pick<Script, 'id' | 'title' | 'emoji'>[];
};
