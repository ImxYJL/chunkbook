import { describe, expect, test } from 'vitest';
import { hasTagName, toggleTagName } from './tagNames';

// 기대값은 docs/test-checklist.md의 "이미 쓴 태그 누르기" 표에 있다.
describe('toggleTagName', () => {
  test('누른 태그가 들어가고 쉼표로 끝난다', () => {
    expect(toggleTagName('', '피아노')).toBe('피아노, ');
    expect(toggleTagName('취미', '피아노')).toBe('취미, 피아노, ');
    expect(toggleTagName('취미, ', '피아노')).toBe('취미, 피아노, ');
  });

  test('쓰다 만 이름은 누른 태그로 바뀐다', () => {
    expect(toggleTagName('취미, 피', '피아노')).toBe('취미, 피아노, ');
  });

  test('쉼표까지 쓴 이름은 남는다', () => {
    expect(toggleTagName('취미, 피,', '피아노')).toBe('취미, 피, 피아노, ');
  });

  test('이미 들어 있으면 빠진다', () => {
    expect(toggleTagName('피아노, opic, 취미', 'OPIc')).toBe('피아노, 취미');
    expect(toggleTagName('피아노, ', '피아노')).toBe('');
  });
});

test('대소문자만 다르면 들어 있는 태그다', () => {
  expect(hasTagName('피아노, opic', 'OPIc')).toBe(true);
  expect(hasTagName('피아노, 취', '취미')).toBe(false);
});
