import { describe, expect, test } from 'vitest';
import { formatReviewDate } from './date';

// 기대값은 docs/test-checklist.md의 "다음 복습 날짜 보여 주기" 표에 있다.
describe('formatReviewDate', () => {
  const now = new Date('2026-12-28T23:50:00+09:00');

  test('오늘이거나 이미 지났으면 오늘이다', () => {
    expect(formatReviewDate('2026-12-27T15:00:00Z', now)).toBe('오늘'); // 한국 28일 0시
    expect(formatReviewDate('2026-12-19T15:00:00Z', now)).toBe('오늘'); // 한국 20일 0시
  });

  test('10분 뒤라도 날짜가 바뀌면 내일이다', () => {
    expect(formatReviewDate('2026-12-28T15:00:00Z', now)).toBe('내일'); // 한국 29일 0시
  });

  test('이틀 이상 남으면 며칠 뒤인지 보여 준다', () => {
    expect(formatReviewDate('2026-12-30T15:00:00Z', now)).toBe('3일 뒤'); // 한국 31일 0시
  });
});
