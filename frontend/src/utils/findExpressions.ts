import { DEFAULT_IMPORTANCE } from '@/constants/expression';
import type { ExpressionType } from '@/types/expression';
import type { Script } from '@/types/script';
import {
  type MarkedBlock,
  type MarkedSegment,
  markExpressions,
} from './markExpressions';
import {
  getPairedText,
  getPlainText,
  parseMarkdown,
  parseSentence,
} from './markdown';
import {
  guessType,
  pickExpression,
  pickTranslation,
  type TextRange,
  toOneLine,
} from './pickText';

type Sentence = { en: string; ko: string };

/** 본문에 볼드나 형광펜으로 표시했지만 아직 저장하지 않은 표현. */
export type FoundExpression = {
  type: ExpressionType;
  textEn: string;
  /** 형광펜 문장은 해석이 있으면 채워져 있고, 볼드는 비어 있다. */
  meaningKo: string;
  importance: number;
  /** 출처 문장. 같은 표현을 여러 문장에 표시했으면 여러 개다. */
  sources: Sentence[];
};

/** 볼드 하나나 형광펜 하나에서 찾은 것. */
type FoundMark = Omit<FoundExpression, 'sources' | 'importance'> & {
  start: number;
  source: Sentence;
  isSaved: boolean;
};

/**
 * 표시가 같은 조각이 이어지면 하나로 묶어서 자리를 준다. 표시가 없는 조각(null)은 건너뛴다.
 * 볼드 하나도 그 안에 저장한 표현이 있으면 여러 조각으로 나뉘어 있다.
 */
const findMarks = (
  { segments }: MarkedBlock,
  getMark: (segment: MarkedSegment) => number | null,
) => {
  const marks: (TextRange & { segments: MarkedSegment[] })[] = [];
  let previousMark: number | null = null;
  let start = 0;

  for (const segment of segments) {
    const end = start + segment.text.length;
    const mark = getMark(segment);

    if (mark !== null && mark === previousMark) {
      const current = marks[marks.length - 1];
      current.end = end;
      current.segments.push(segment);
    } else if (mark !== null) {
      marks.push({ start, end, segments: [segment] });
    }
    previousMark = mark;
    start = end;
  }
  return marks;
};

/** 볼드로 꾸민 제목, **A:**처럼 말하는 사람을 적은 것, 영어가 없는 것은 표현이 아니다. */
const isDecoration = (block: MarkedBlock, { start, end }: TextRange) => {
  const text = getPlainText(block);
  const bold = text.slice(start, end).trim();

  return (
    (block.isHeading && bold === text) || bold.endsWith(':') || !/[a-z]/i.test(bold)
  );
};

const findInBlock = (block: MarkedBlock, textKo: string): FoundMark[] => {
  const text = getPlainText(block);

  const phrases = findMarks(block, ({ isBold }) => (isBold ? 0 : null))
    .filter((mark) => !isDecoration(block, mark))
    .flatMap((mark): FoundMark[] => {
      const picked = pickExpression(text, mark);
      if (!picked) return [];

      return [
        {
          type: guessType(picked.textEn),
          textEn: picked.textEn,
          meaningKo: '',
          start: mark.start,
          source: { en: picked.sourceEn, ko: pickTranslation(text, textKo, mark) },
          isSaved: mark.segments.some(({ expressionId }) => expressionId !== null),
        },
      ];
    });

  const sentences = findMarks(block, ({ highlightIndex }) => highlightIndex).map(
    (mark): FoundMark => {
      // 앞뒤로 늘리지 않고 칠한 글자를 그대로 쓴다. "A: ==How was it?=="에서 A:는 빠진다.
      const sentence = toOneLine(text.slice(mark.start, mark.end));
      const translation = pickTranslation(text, textKo, mark);

      return {
        type: 'SENTENCE',
        textEn: sentence,
        meaningKo: translation,
        start: mark.start,
        source: { en: sentence, ko: translation },
        isSaved: mark.segments.some(({ sentenceId }) => sentenceId !== null),
      };
    },
  );

  return [...sentences, ...phrases].toSorted((a, b) => a.start - b.start);
};

/** 노래의 후렴처럼 같은 문장이 여러 번 나오면 하나만 남긴다. 서버처럼 **를 빼고 비교한다. */
const getUniqueSentences = (sentences: Sentence[]) => {
  const texts = sentences.map(({ en }) => en.replaceAll('**', ''));
  return sentences.filter((_, index) => texts.indexOf(texts[index]) === index);
};

/** 본문의 볼드와 형광펜에서 아직 저장하지 않은 표현을 나온 순서대로 찾는다. */
export const findExpressions = ({
  bodyMd,
  translationKo,
  expressions,
}: Script): FoundExpression[] => {
  const enBlocks = markExpressions(parseMarkdown(bodyMd), expressions);
  const koBlocks = parseMarkdown(translationKo ?? '');

  // 대소문자만 다르면 같은 표현이다. 서버가 합치는 기준과 같다.
  const sameTexts = new Map<string, FoundMark[]>();
  enBlocks.forEach((block, index) => {
    const textKo = getPairedText(enBlocks, koBlocks, index);

    for (const mark of findInBlock(block, textKo)) {
      const key = mark.textEn.toLowerCase();
      sameTexts.set(key, [...(sameTexts.get(key) ?? []), mark]);
    }
  });

  // 저장한 뒤에 본문의 문장을 고치면 그 자리를 찾을 수 없다. 저장할 때 볼드였던 글자로 알아본다.
  const savedTexts = expressions
    .flatMap(({ sentences }) => sentences.flatMap(parseSentence))
    .filter(({ isBold }) => isBold)
    .map(({ text }) => text.toLowerCase());

  return (
    [...sameTexts]
      // 같은 표현을 한 곳에서라도 저장했으면 뜻을 또 묻지 않는다
      .filter(
        ([text, marks]) =>
          !savedTexts.includes(text) && marks.every(({ isSaved }) => !isSaved),
      )
      .map(([, marks]) => ({
        type: marks[0].type,
        textEn: marks[0].textEn,
        meaningKo: marks[0].meaningKo,
        importance: DEFAULT_IMPORTANCE,
        sources: getUniqueSentences(marks.map(({ source }) => source)),
      }))
  );
};
