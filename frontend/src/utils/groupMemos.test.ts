import { describe, expect, test } from 'vitest';
import { groupMemos } from './groupMemos';
import { parseMarkdown } from './markdown';

const BODY = `So I finally **sat down**. I kept putting
it off because ==work was crazy.==

It all came back to me.`;

const KEPT = 'I kept putting it off because work was crazy.';

/** 읽기 쉽게 "문단 번호: 메모들"로 적는다. 메모의 내용은 단 순서대로 1, 2, 3이다. */
const render = (body: string, sentences: (string | null)[]) =>
  groupMemos(
    parseMarkdown(body),
    sentences.map((sentenceEn, index) => ({
      id: index + 1,
      sentenceEn,
      contentMd: `${index + 1}`,
    })),
  ).map(
    ({ blockIndex, memos }) =>
      `${blockIndex}: ${memos.map(({ contentMd }) => contentMd).join(', ')}`,
  );

// 기대값은 docs/test-checklist.md의 "메모 보여 주기" 표에 있다.
describe('groupMemos', () => {
  test('메모를 단 문장이 있는 문단 아래에 놓는다', () => {
    expect(render(BODY, ['It all came back to me.'])).toEqual(['1: 1']);
  });

  test('본문의 그 문장에 기호나 줄바꿈이 있어도 찾는다', () => {
    expect(render(BODY, ['So I finally sat down.'])).toEqual(['0: 1']);
    expect(render(BODY, [KEPT])).toEqual(['0: 1']);
  });

  test('같은 문장에 단 메모는 단 순서대로 묶는다', () => {
    expect(render(BODY, [KEPT, 'It all came back to me.', KEPT])).toEqual([
      '0: 1, 3',
      '1: 2',
    ]);
  });

  test('한 문단 안에서는 본문에 먼저 나온 문장이 먼저다', () => {
    expect(render(BODY, [KEPT, 'So I finally sat down.'])).toEqual(['0: 2', '0: 1']);
  });

  test('똑같은 문장이 두 문단에 있으면 첫째 문단 아래에만 놓는다', () => {
    expect(render('One.\n\nSo yeah.\n\nSo yeah.', ['So yeah.'])).toEqual(['1: 1']);
  });

  test('문단이 그 문장 하나뿐인지 알려 준다', () => {
    const [kept, back] = groupMemos(parseMarkdown(BODY), [
      { id: 1, sentenceEn: KEPT, contentMd: '1' },
      { id: 2, sentenceEn: 'It all came back to me.', contentMd: '2' },
    ]);
    expect(kept.isWholeBlock).toBe(false);
    expect(back.isWholeBlock).toBe(true);
  });

  test('본문에 없는 문장과 지문 전체에 단 메모는 맨 아래이고, 지문 전체에 단 것이 더 아래다', () => {
    expect(render(BODY, [null, 'I changed this.', null])).toEqual([
      '-1: 2',
      '-1: 1, 3',
    ]);
  });
});
