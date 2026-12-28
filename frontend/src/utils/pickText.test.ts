import { describe, expect, test } from 'vitest';
import { pickExpression, pickSentence, pickTranslation } from './pickText';

const PARAGRAPH =
  'So last weekend I finally sat down at the piano. I kept putting it off because work was crazy.';

/** 글에서 picked가 있는 자리를 마우스로 고른 것처럼 넘긴다. */
const rangeOf = (text: string, picked: string) => {
  const start = text.indexOf(picked);
  if (start === -1) throw new Error(`"${picked}"가 본문에 없다`);
  return { start, end: start + picked.length };
};

const pickExpressionFrom = (text: string, picked: string) =>
  pickExpression(text, rangeOf(text, picked));

const pickSentenceFrom = (text: string, picked: string) =>
  pickSentence(text, rangeOf(text, picked));

// 기대값은 docs/test-checklist.md의 "고른 글자로 저장하기" 표에 있다.
describe('pickExpression', () => {
  const PUTTING_IT_OFF = {
    textEn: 'putting it off',
    sourceEn: 'I kept **putting it off** because work was crazy.',
  };

  test('고른 글자가 표현이고, 출처 문장에서 그 부분을 **로 감싼다', () => {
    expect(pickExpressionFrom(PARAGRAPH, 'putting it off')).toEqual(PUTTING_IT_OFF);
  });

  test('앞뒤 공백을 같이 골라도 표현만 남는다', () => {
    expect(pickExpressionFrom(PARAGRAPH, ' putting it off ')).toEqual(
      PUTTING_IT_OFF,
    );
  });

  test('단어 중간에서 시작하고 끝나도 단어 전체를 고른 것으로 본다', () => {
    expect(pickExpressionFrom(PARAGRAPH, 'tting it o')).toEqual(PUTTING_IT_OFF);
  });

  test('작은따옴표, 붙임표, 숫자가 붙어 있으면 한 단어로 본다', () => {
    const text = "I don't work part-time after 7pm.";

    expect(pickExpressionFrom(text, 'don')?.textEn).toBe("don't");
    expect(pickExpressionFrom(text, 'time')?.textEn).toBe('part-time');
    expect(pickExpressionFrom(text, 'pm')?.textEn).toBe('7pm');
  });

  test('끝의 마침표는 뺀다', () => {
    expect(pickExpressionFrom(PARAGRAPH, 'crazy.')).toEqual({
      textEn: 'crazy',
      sourceEn: 'I kept putting it off because work was **crazy**.',
    });
  });

  test('공백이나 마침표만 고르면 저장할 것이 없다', () => {
    expect(pickExpressionFrom(PARAGRAPH, ' ')).toBeNull();
    expect(pickExpressionFrom(PARAGRAPH, '. ')).toBeNull();
    expect(pickSentenceFrom(PARAGRAPH, '. ')).toBeNull();
  });

  test('줄이 바뀌면 문장이 끝난 것으로 본다', () => {
    expect(pickExpressionFrom('A: How was it?\nB: Pretty good.', 'Pretty')).toEqual({
      textEn: 'Pretty',
      sourceEn: 'B: **Pretty** good.',
    });
  });

  test('두 줄에 걸쳐 고르면 한 줄로 합친다', () => {
    const text = 'I kept putting it\noff because work was crazy.';

    expect(pickExpressionFrom(text, 'putting it\noff')).toEqual(PUTTING_IT_OFF);
  });
});

describe('pickSentence', () => {
  test('고른 글자가 들어 있는 문장 전체를 저장한다', () => {
    expect(pickSentenceFrom(PARAGRAPH, 'putting it off')).toEqual({
      textEn: 'I kept putting it off because work was crazy.',
      sourceEn: 'I kept putting it off because work was crazy.',
    });
  });

  test('문장의 끝이나 처음을 골라도 옆 문장은 들어가지 않는다', () => {
    expect(pickSentenceFrom(PARAGRAPH, 'piano.')?.textEn).toBe(
      'So last weekend I finally sat down at the piano.',
    );
    expect(pickSentenceFrom(PARAGRAPH, 'I kept')?.textEn).toBe(
      'I kept putting it off because work was crazy.',
    );
  });

  test('두 문장에 걸쳐 고르면 두 문장을 모두 저장한다', () => {
    expect(pickSentenceFrom(PARAGRAPH, 'piano. I kept')?.textEn).toBe(PARAGRAPH);
  });

  test('Dr.의 마침표에서 문장을 끊지 않는다', () => {
    const text = 'I saw Dr. Kim today. He was nice.';

    expect(pickSentenceFrom(text, 'saw')?.textEn).toBe('I saw Dr. Kim today.');
    expect(pickSentenceFrom(text, 'Kim')?.textEn).toBe('I saw Dr. Kim today.');
    expect(pickSentenceFrom(text, 'nice')?.textEn).toBe('He was nice.');
  });

  test('줄임말로 끝나는 문장도 저장한다', () => {
    expect(pickSentenceFrom('I live on Main St.', 'live')?.textEn).toBe(
      'I live on Main St.',
    );
  });
});

describe('pickTranslation', () => {
  const TRANSLATION =
    '지난 주말에 드디어 피아노 앞에 앉았어. 일이 너무 바빠서 계속 미뤘어.';

  const pickTranslationFrom = (picked: string, translation: string) =>
    pickTranslation(PARAGRAPH, translation, rangeOf(PARAGRAPH, picked));

  test('문장 수가 같으면 같은 순서의 한국어 문장을 준다', () => {
    expect(pickTranslationFrom('sat down at', TRANSLATION)).toBe(
      '지난 주말에 드디어 피아노 앞에 앉았어.',
    );
    expect(pickTranslationFrom('putting it off', TRANSLATION)).toBe(
      '일이 너무 바빠서 계속 미뤘어.',
    );
  });

  test('두 문장에 걸쳐 고르면 두 문장을 준다', () => {
    expect(pickTranslationFrom('piano. I kept', TRANSLATION)).toBe(TRANSLATION);
  });

  test('문장 수가 다르거나 한국어가 없으면 비워 둔다', () => {
    expect(
      pickTranslationFrom('sat down at', '피아노 앞에 앉았는데, 계속 미뤘거든.'),
    ).toBe('');
    expect(pickTranslationFrom('sat down at', '')).toBe('');
  });
});
