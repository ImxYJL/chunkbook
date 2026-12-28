import { describe, expect, test } from 'vitest';
import { parseMarkdown } from './markdown';

/** 읽기 쉽게 볼드는 [b]로, 형광펜은 번호를 붙여 [h0]으로 적는다. */
const render = (markdown: string) =>
  parseMarkdown(markdown).map(({ isHeading, segments }) => {
    const text = segments
      .map(({ text, isBold, highlightIndex }) => {
        const bold = isBold ? '[b]' : '';
        const highlight = highlightIndex === null ? '' : `[h${highlightIndex}]`;
        return `${highlight}${bold}${text}`;
      })
      .join('|');
    return isHeading ? `제목: ${text}` : text;
  });

// 기대값은 docs/test-checklist.md의 "본문 표시" 표에 있다.
describe('parseMarkdown', () => {
  test('**로 감싼 부분만 볼드가 된다', () => {
    expect(render('I kept **putting it off**.')).toEqual([
      'I kept |[b]putting it off|.',
    ]);
  });

  test('볼드 두 개 사이의 글은 볼드가 아니다', () => {
    expect(render('**rusty** and **lost**')).toEqual(['[b]rusty| and |[b]lost']);
  });

  test('형광펜 안에 볼드가 있어도 형광펜은 하나다', () => {
    expect(render("==I've **been meaning to** start.==")).toEqual([
      "[h0]I've |[h0][b]been meaning to|[h0] start.",
    ]);
  });

  test('볼드 안에 형광펜이 있어도 된다', () => {
    expect(render('**get ==the hang==**')).toEqual(['[b]get |[h0][b]the hang']);
  });

  test('형광펜마다 번호가 다르고, 번호는 문단이 바뀌어도 이어진다', () => {
    expect(render('==A.== B. ==C.==\n\n==D.==')).toEqual([
      '[h0]A.| B. |[h1]C.',
      '[h2]D.',
    ]);
  });

  test('볼드 안에서 줄이 바뀌어도 볼드다', () => {
    expect(render('**get the\nhang of** it')).toEqual(['[b]get the\nhang of| it']);
  });

  test('짝이 없는 기호는 글자 그대로 둔다', () => {
    expect(render('2 ** 3 and a == b')).toEqual(['2 ** 3 and a == b']);
    expect(render('**혼자')).toEqual(['**혼자']);
  });

  test('기호 바로 안쪽이 공백이면 짝이 있어도 글자 그대로 둔다', () => {
    expect(render('a ** b** c')).toEqual(['a ** b** c']);
    expect(render('a **b ** c')).toEqual(['a **b ** c']);
  });

  test('빈 줄로 문단을 나누고, 빈 문단은 만들지 않는다', () => {
    expect(render('\n\nOne.\n\n\n\nTwo.\n\n')).toEqual(['One.', 'Two.']);
    expect(render('One.\n \nTwo.')).toEqual(['One.', 'Two.']);
  });

  test('빈 글에는 문단이 없다', () => {
    expect(render('')).toEqual([]);
    expect(render(' \n ')).toEqual([]);
  });

  test('줄을 한 번만 바꾸면 문단은 그대로고 줄바꿈이 남는다', () => {
    expect(render('A: Hi.\nB: Hello.')).toEqual(['A: Hi.\nB: Hello.']);
  });

  test('#으로 시작하는 줄은 빈 줄이 없어도 제목으로 나눈다', () => {
    expect(render('# 피아노\nSo last weekend.')).toEqual([
      '제목: 피아노',
      'So last weekend.',
    ]);
  });

  test('#과 글자가 붙어 있으면 제목이 아니다', () => {
    expect(render('#피아노\nSo last weekend.')).toEqual([
      '#피아노\nSo last weekend.',
    ]);
  });
});
