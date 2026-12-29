import type { ScriptExpression } from '@/types/script';
import {
  getPlainText,
  parseSentence,
  type TextBlock,
  type TextSegment,
} from './markdown';

export type MarkedSegment = TextSegment & {
  /** 누르면 열리는 표현. 저장한 표현이 아니면 null. */
  expressionId: number | null;
  /** 문장째 저장한 표현. 저장한 문장이 아니면 null. */
  sentenceId: number | null;
};

export type MarkedBlock = Omit<TextBlock, 'segments'> & {
  segments: MarkedSegment[];
};

const SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\]/g;

/**
 * 저장한 문장을 본문에서 찾는 정규식. 띄어 쓴 자리에는 줄바꿈이 와도 된다.
 * **로 감싼 부분은 괄호로 묶어서, 찾은 뒤에 그 자리만 따로 알 수 있게 한다.
 */
const toPattern = (sentence: string) => {
  const pattern = parseSentence(sentence)
    .map(({ text, isBold }) => {
      const escaped = text
        .replace(SPECIAL_CHARACTERS, '\\$&')
        .replace(/\s+/g, '\\s+');
      return isBold ? `(${escaped})` : escaped;
    })
    .join('');

  return new RegExp(pattern, 'dg');
};

const isSameMark = (a: MarkedSegment, b: MarkedSegment) =>
  a.isBold === b.isBold &&
  a.highlightIndex === b.highlightIndex &&
  a.expressionId === b.expressionId &&
  a.sentenceId === b.sentenceId;

/**
 * 본문에 저장한 표현을 표시한다. 문장의 **로 감싼 부분은 누를 수 있는 표현이 되고,
 * **가 없는 문장은 전체에 형광펜을 칠한다. 본문을 고쳐서 문장이 없으면 표시하지 않는다.
 */
export const markExpressions = (
  blocks: TextBlock[],
  expressions: ScriptExpression[],
): MarkedBlock[] => {
  // 짧은 표현을 나중에 칠한다. 긴 표현 안에 있어도 가려지지 않는다.
  const patterns = expressions
    .toSorted((a, b) => b.textEn.length - a.textEn.length)
    .flatMap(({ id, sentences }) =>
      sentences.map((sentence) => ({ id, pattern: toPattern(sentence) })),
    );

  return blocks.map((block) => {
    const text = getPlainText(block);
    // 글자마다 어느 표현이고 어느 문장인지 적는다.
    const expressionIds = Array<number | null>(text.length).fill(null);
    const sentenceIds = Array<number | null>(text.length).fill(null);

    for (const { id, pattern } of patterns) {
      for (const { indices } of text.matchAll(pattern)) {
        // 괄호가 모두 꼭 있어야 찾아지는 정규식이라 빠지는 자리가 없다.
        const [sentence, ...boldParts] = indices as [number, number][];
        if (boldParts.length === 0) sentenceIds.fill(id, ...sentence);
        for (const boldPart of boldParts) expressionIds.fill(id, ...boldPart);
      }
    }

    // 표시가 같은 글자끼리 다시 묶는다.
    const segments: MarkedSegment[] = [];
    let index = 0;
    for (const segment of block.segments) {
      for (const character of segment.text.split('')) {
        const marked = {
          text: character,
          isBold: segment.isBold,
          highlightIndex: segment.highlightIndex,
          expressionId: expressionIds[index],
          sentenceId: sentenceIds[index],
        };
        const previous = segments.at(-1);
        if (previous && isSameMark(previous, marked)) previous.text += character;
        else segments.push(marked);
        index += 1;
      }
    }

    return { ...block, segments };
  });
};
