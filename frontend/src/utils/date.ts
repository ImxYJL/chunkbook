/** 올해면 "12.21", 다른 해면 "2025.12.21". */
export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return date.getFullYear() === new Date().getFullYear()
    ? `${month}.${day}`
    : `${date.getFullYear()}.${month}.${day}`;
};

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** 한국 날짜로 며칠째인지. 한국은 UTC보다 9시간 빠르고 서머타임이 없다. */
const getKoreanDay = (date: Date) => Math.floor((date.getTime() + 9 * HOUR) / DAY);

/** 다음 복습이 언제인지. 컴퓨터의 시간대와 상관없이 한국 날짜로 센다. */
export const formatReviewDate = (nextReviewAt: string, now = new Date()) => {
  const daysLeft = getKoreanDay(new Date(nextReviewAt)) - getKoreanDay(now);

  if (daysLeft <= 0) return '오늘';
  if (daysLeft === 1) return '내일';
  return `${daysLeft}일 뒤`;
};
