import type { ExpressionType } from '@/types/expression';

/** start번째 글자부터 end번째 글자 앞까지. */
export type TextRange = { start: number; end: number };

const WORD_CHARACTER = /[\p{L}\p{N}'’-]/u;
// Segmenter는 "Dr. Kim"을 두 문장으로 나눈다. 이 줄임말로 끝난 조각은 다음 조각과 이어 붙인다.
const TITLE_AT_END = /\b(Mr|Mrs|Ms|Dr|Prof|St)\.\s*$/;

const sentenceSegmenter = new Intl.Segmenter('en', { granularity: 'sentence' });

const isWordCharacter = (character: string | undefined) =>
  character !== undefined && WORD_CHARACTER.test(character);

export const toOneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/** 글을 문장으로 나눈다. 줄이 바뀌는 곳에서도 나뉜다. */
const splitSentences = (text: string): TextRange[] => {
  const sentences: TextRange[] = [];
  let start = 0;

  for (const { index, segment } of sentenceSegmenter.segment(text)) {
    const end = index + segment.length;
    if (TITLE_AT_END.test(segment) && end < text.length) continue;

    sentences.push({ start, end });
    start = end;
  }
  return sentences;
};

/** 양 끝의 공백과 문장 부호를 빼고, 단어가 중간에서 잘렸으면 단어 끝까지 늘린다. */
const fitToWords = (text: string, { start, end }: TextRange): TextRange | null => {
  while (start < end && !isWordCharacter(text[start])) start += 1;
  while (start < end && !isWordCharacter(text[end - 1])) end -= 1;
  if (start === end) return null;

  while (isWordCharacter(text[start - 1])) start -= 1;
  while (isWordCharacter(text[end])) end += 1;
  return { start, end };
};

/** 고른 글자가 들어 있는 문장들이 몇 번째부터 몇 번째까지인지. */
const findSentenceIndexes = (sentences: TextRange[], { start, end }: TextRange) => ({
  first: sentences.findIndex((sentence) => start < sentence.end),
  last: sentences.findLastIndex((sentence) => sentence.start < end),
});

const findSentence = (text: string, range: TextRange): TextRange => {
  const sentences = splitSentences(text);
  const { first, last } = findSentenceIndexes(sentences, range);

  return { start: sentences[first].start, end: sentences[last].end };
};

/** 고른 글자로 저장할 표현과 출처 문장. 고른 것이 공백이나 문장 부호뿐이면 null이다. */
export const pickExpression = (text: string, range: TextRange) => {
  const words = fitToWords(text, range);
  if (!words) return null;

  const sentence = findSentence(text, words);
  const before = text.slice(sentence.start, words.start);
  const picked = text.slice(words.start, words.end);
  const after = text.slice(words.end, sentence.end);

  return {
    textEn: toOneLine(picked),
    sourceEn: toOneLine(`${before}**${picked}**${after}`),
  };
};

/** 표현의 종류를 짐작한다. 한 단어면 단어, 아니면 청크다. */
export const guessType = (textEn: string): ExpressionType =>
  textEn.includes(' ') ? 'CHUNK' : 'WORD';

/** 고른 글자가 들어 있는 문장 전체를 저장한다. */
export const pickSentence = (text: string, range: TextRange) => {
  const words = fitToWords(text, range);
  if (!words) return null;

  const { start, end } = findSentence(text, words);
  const sentence = toOneLine(text.slice(start, end));

  return { textEn: sentence, sourceEn: sentence };
};

/**
 * 고른 영어 문장의 해석. 문단의 영어와 한국어 문장 수가 같을 때만 같은 순서의 문장을 준다.
 * 수가 다르면 어느 문장이 짝인지 알 수 없어서 비워 둔다.
 */
export const pickTranslation = (
  textEn: string,
  textKo: string,
  range: TextRange,
) => {
  const words = fitToWords(textEn, range);
  const sentencesEn = splitSentences(textEn);
  const sentencesKo = splitSentences(textKo);
  if (!words || sentencesEn.length !== sentencesKo.length) return '';

  const { first, last } = findSentenceIndexes(sentencesEn, words);
  return toOneLine(textKo.slice(sentencesKo[first].start, sentencesKo[last].end));
};
