import { describe, expect, test } from 'vitest';
import type { Script, ScriptExpression } from '@/types/script';
import { findExpressions } from './findExpressions';

const toScript = (
  bodyMd: string,
  translationKo: string | null = null,
  expressions: ScriptExpression[] = [],
): Script => ({
  id: 5,
  title: '지문',
  emoji: null,
  tags: [],
  bodyMd,
  translationKo,
  expressions,
  memos: [],
  createdAt: '2026-12-29T00:00:00Z',
  updatedAt: '2026-12-29T00:00:00Z',
});

const toExpression = (textEn: string, ...sentences: string[]): ScriptExpression => ({
  id: 31,
  type: 'CHUNK',
  textEn,
  meaningKo: '뜻',
  sentences,
});

const findTexts = (bodyMd: string, ...saved: ScriptExpression[]) =>
  findExpressions(toScript(bodyMd, null, saved)).map(({ textEn }) => textEn);

// 기대값은 docs/test-checklist.md의 "본문에서 표현 찾기" 표에 있다.
describe('findExpressions', () => {
  test('볼드는 출처 문장과 함께 찾고, 뜻은 비워 둔다', () => {
    expect(
      findExpressions(
        toScript('Hi. I kept **putting it off** because work was crazy.'),
      ),
    ).toEqual([
      {
        type: 'CHUNK',
        textEn: 'putting it off',
        meaningKo: '',
        importance: 1,
        sources: [
          { en: 'I kept **putting it off** because work was crazy.', ko: '' },
        ],
      },
    ]);
  });

  test('한 단어는 단어로 본다', () => {
    const [rusty] = findExpressions(toScript('My left hand is **rusty**.'));

    expect(rusty.type).toBe('WORD');
  });

  test('형광펜은 칠한 글자 그대로 문장 하나다', () => {
    const body = 'A: ==It all came\nback to me.== So yeah.';

    expect(findExpressions(toScript(body))).toEqual([
      {
        type: 'SENTENCE',
        textEn: 'It all came back to me.',
        meaningKo: '',
        importance: 1,
        sources: [{ en: 'It all came back to me.', ko: '' }],
      },
    ]);
  });

  test('본문에 나온 순서대로 찾는다', () => {
    expect(
      findTexts("So **rusty**. ==I've **been meaning to** start.==\n\n**Finally**."),
    ).toEqual([
      'rusty',
      "I've been meaning to start.",
      'been meaning to',
      'Finally',
    ]);
    expect(findTexts('==**Rusty** or not, I played.==')).toEqual([
      'Rusty or not, I played.',
      'Rusty',
    ]);
  });

  test('같은 표현이 여러 문장에 있으면 하나로 묶고 문장을 모은다', () => {
    const found = findExpressions(
      toScript('My hand is **rusty**.\n\n**Rusty** or not, I played.'),
    );

    expect(found).toHaveLength(1);
    expect(found[0].textEn).toBe('rusty');
    expect(found[0].sources.map(({ en }) => en)).toEqual([
      'My hand is **rusty**.',
      '**Rusty** or not, I played.',
    ]);
  });

  test('같은 문장이 여러 번 나오면 출처 문장은 하나다', () => {
    const [comeBack, rusty] = findExpressions(
      toScript(
        '==Come back.== Oh, ==come back.== ==Come back.==\n\n**Rusty** hands, **rusty** voice.',
      ),
    );

    expect(comeBack.sources.map(({ en }) => en)).toEqual([
      'Come back.',
      'come back.',
    ]);
    expect(rusty.sources.map(({ en }) => en)).toEqual([
      '**Rusty** hands, rusty voice.',
    ]);
  });

  test('문단과 문장의 수가 맞으면 해석을 채우고, 형광펜은 뜻도 채운다', () => {
    const [rusty, sentence] = findExpressions(
      toScript(
        'Hi.\n\nMy hand is **rusty**. ==It came back.==',
        '안녕.\n\n손이 굳었어. 다시 기억났어.',
      ),
    );

    expect(rusty.meaningKo).toBe('');
    expect(rusty.sources[0].ko).toBe('손이 굳었어.');
    expect(sentence.meaningKo).toBe('다시 기억났어.');
    expect(sentence.sources[0].ko).toBe('다시 기억났어.');
  });

  test('문단이나 문장의 수가 다르면 해석을 비워 둔다', () => {
    const body = 'Hi.\n\nMy hand is **rusty**. ==It came back.==';

    for (const translation of ['안녕. 손이 굳었어.', '안녕.\n\n손이 굳었어.']) {
      const [rusty, sentence] = findExpressions(toScript(body, translation));

      expect(rusty.sources[0].ko).toBe('');
      expect(sentence.meaningKo).toBe('');
    }
  });

  test('제목, 말하는 사람, 한국어를 꾸민 볼드는 표현이 아니다', () => {
    expect(
      findTexts(
        '# **Day 1**\n\n**A:** How was it?\n\n**B: **Good.\n\n**중요** **1.**',
      ),
    ).toEqual([]);
    expect(findTexts('# How I got **the hang of** it')).toEqual(['the hang of']);
  });

  test('볼드도 형광펜도 없으면 비어 있다', () => {
    expect(findTexts('Hello. `**rusty**`')).toEqual([]);
    expect(findTexts('')).toEqual([]);
  });
});

describe('findExpressions: 이미 저장한 것', () => {
  test('저장한 볼드는 빠진다. 영어를 고쳐 저장했어도 같다', () => {
    const putOff = toExpression('put off', 'I kept **putting it off** for weeks.');

    expect(
      findTexts('I kept **putting it off** for weeks. So **rusty**.', putOff),
    ).toEqual(['rusty']);
  });

  test('저장한 뒤에 본문의 문장을 고쳐도 다시 나오지 않는다', () => {
    const putOff = toExpression('put off', '**Putting it off** was bad.');

    expect(findTexts('I kept **putting it off** for weeks.', putOff)).toEqual([]);
  });

  test('볼드의 일부만 저장했어도 빠진다', () => {
    const getAround = toExpression(
      'got around to',
      'I **got around to** reading it.',
    );

    expect(findTexts('I **got around to reading** it.', getAround)).toEqual([]);
    expect(
      findTexts(
        'I **got around to reading** it. She **got around to reading** it too.',
        getAround,
      ),
    ).toEqual([]);
  });

  test('같은 볼드 중 하나라도 저장했으면 모두 빠진다', () => {
    const rusty = toExpression('get rusty', 'My hand is **rusty**.');

    expect(findTexts('My hand is **rusty**. **Rusty** or not.', rusty)).toEqual([]);
  });

  test('형광펜 문장을 저장하면 문장만, 그 안의 볼드를 저장하면 볼드만 빠진다', () => {
    const body = "==I've **been meaning to** start.==";

    expect(
      findTexts(
        body,
        toExpression("I've been meaning to start.", "I've been meaning to start."),
      ),
    ).toEqual(['been meaning to']);
    expect(
      findTexts(
        body,
        toExpression('been meaning to', "I've **been meaning to** start."),
      ),
    ).toEqual(["I've been meaning to start."]);
  });
});
