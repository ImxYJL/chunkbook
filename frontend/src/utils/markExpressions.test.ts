import { describe, expect, test } from 'vitest';
import type { ScriptExpression } from '@/types/script';
import { markExpressions } from './markExpressions';
import { parseMarkdown } from './markdown';

const toExpression = (
  id: number,
  textEn: string,
  sentences: string[],
): ScriptExpression => ({ id, type: 'CHUNK', textEn, meaningKo: '뜻', sentences });

/** 읽기 쉽게 누를 수 있는 표현은 [31], 형광펜은 [h32], 본문의 볼드는 [b]를 붙인다. */
const render = (bodyMd: string, expressions: ScriptExpression[]) =>
  markExpressions(parseMarkdown(bodyMd), expressions).map(({ segments }) =>
    segments
      .map(({ text, isBold, highlightIndex, expressionId, sentenceId }) => {
        const markerIndex = highlightIndex ?? sentenceId;
        const highlight = markerIndex === null ? '' : `[h${markerIndex}]`;
        const expression = expressionId === null ? '' : `[${expressionId}]`;
        return `${highlight}${expression}${isBold ? '[b]' : ''}${text}`;
      })
      .join('|'),
  );

// 기대값은 docs/test-checklist.md의 "저장한 표현을 본문에 표시하기" 표에 있다.
describe('markExpressions', () => {
  test('저장한 문장의 ** 부분만 누를 수 있고, 다른 문장의 같은 말은 그대로다', () => {
    const putOff = toExpression(31, 'put off', [
      'I kept **putting it off** because work was crazy.',
    ]);

    expect(
      render('I kept putting it off because work was crazy. Stop putting it off.', [
        putOff,
      ]),
    ).toEqual([
      'I kept |[31]putting it off| because work was crazy. Stop putting it off.',
    ]);
  });

  test('**가 떨어져 있으면 각각만 누를 수 있다', () => {
    const putOff = toExpression(31, 'put off', ["Don't **put** it **off**."]);

    expect(render("Don't put it off.", [putOff])).toEqual([
      "Don't |[31]put| it |[31]off|.",
    ]);
  });

  test('**가 없는 문장은 전체에 형광펜을 칠한다', () => {
    const sentence = toExpression(32, 'It all came back to me.', [
      'It all came back to me.',
    ]);

    expect(render('So yeah. It all came back to me. Nice.', [sentence])).toEqual([
      'So yeah. |[h32]It all came back to me.| Nice.',
    ]);
  });

  test('본문의 **와 ==는 건너뛰고 찾고, 그 표시도 그대로 보인다', () => {
    const putOff = toExpression(31, 'put off', [
      'I kept **putting it off** because work was crazy.',
    ]);

    expect(
      render('==I kept **putting it off** because **work** was crazy.==', [putOff]),
    ).toEqual([
      '[h0]I kept |[h0][31][b]putting it off|[h0] because |[h0][b]work|[h0] was crazy.',
    ]);
  });

  test('문장이나 표현 중간에서 줄이 바뀌어도 찾는다', () => {
    const putOff = toExpression(31, 'put off', [
      'I kept **putting it off** because work was crazy.',
    ]);

    expect(
      render('I kept putting it\noff because work\nwas crazy.', [putOff]),
    ).toEqual(['I kept |[31]putting it\noff| because work\nwas crazy.']);
  });

  test('기호는 글자 그대로 찾는다', () => {
    const chipIn = toExpression(33, 'chip in', [
      'Could you **chip in** ($5)? [maybe]',
    ]);

    expect(render('Could you chip in ($5)? [maybe]', [chipIn])).toEqual([
      'Could you |[33]chip in| ($5)? [maybe]',
    ]);
    // .이 아무 글자나 뜻하면 이 문장도 찾는다
    expect(
      render('It works!', [toExpression(34, 'works', ['It **works**.'])]),
    ).toEqual(['It works!']);
  });

  test('같은 문장이 여러 번 나오면 모두 표시한다', () => {
    const forReal = toExpression(35, 'for real', ['Yeah, **for real**.']);

    expect(
      render('Yeah, for real. Yeah, for real.\n\nYeah, for real.', [forReal]),
    ).toEqual([
      'Yeah, |[35]for real|. Yeah, |[35]for real|.',
      'Yeah, |[35]for real|.',
    ]);
  });

  test('한 표현을 두 문장에서 저장했으면 두 문장에 모두 표시한다', () => {
    const putOff = toExpression(31, 'put off', [
      'I **put** it **off**.',
      'Stop **putting it off**.',
    ]);

    expect(render('I put it off. Stop putting it off.', [putOff])).toEqual([
      'I |[31]put| it |[31]off|. Stop |[31]putting it off|.',
    ]);
  });

  test('본문을 고쳐서 문장이 없으면 표시하지 않는다', () => {
    const putOff = toExpression(31, 'put off', [
      'I kept **putting it off** because work was crazy.',
    ]);

    expect(render('I was putting it off.', [putOff])).toEqual([
      'I was putting it off.',
    ]);
  });

  test('겹친 자리는 저장한 순서와 상관없이 짧은 표현이 열린다', () => {
    const loseTrack = toExpression(36, 'lose track of time', [
      'I **lost track of time**.',
    ]);
    const track = toExpression(37, 'track', ['I lost **track** of time.']);
    const expected = ['I |[36]lost |[37]track|[36] of time|.'];

    expect(render('I lost track of time.', [loseTrack, track])).toEqual(expected);
    expect(render('I lost track of time.', [track, loseTrack])).toEqual(expected);
  });

  test('본문에서 이미 형광펜인 문장을 저장해도 색이 바뀌지 않는다', () => {
    const sentence = toExpression(32, 'It all came back to me.', [
      'It all came back to me.',
    ]);

    expect(render('==It all came back to me.==', [sentence])).toEqual([
      '[h0]It all came back to me.',
    ]);
  });

  test('제목이나 목록에 있는 문장을 표시해도 제목이고 목록이다', () => {
    const giveUp = toExpression(40, 'give up', ['Never **give up**.']);
    const markGiveUp = (bodyMd: string) =>
      markExpressions(parseMarkdown(bodyMd), [giveUp]);

    expect(
      markGiveUp('# Never give up.\n\nHi.').map(({ isHeading }) => isHeading),
    ).toEqual([true, false]);
    expect(
      markGiveUp('- Never give up.\n- Hi.').map(({ bullet }) => bullet),
    ).toEqual(['•', '•']);
  });

  test('저장한 문장 안의 표현도 누를 수 있다', () => {
    const sentence = toExpression(38, 'My left hand is rusty.', [
      'My left hand is rusty.',
    ]);
    const rusty = toExpression(39, 'rusty', ['My left hand is **rusty**.']);

    expect(render('My left hand is rusty.', [sentence, rusty])).toEqual([
      '[h38]My left hand is |[h38][39]rusty|[h38].',
    ]);
  });
});
