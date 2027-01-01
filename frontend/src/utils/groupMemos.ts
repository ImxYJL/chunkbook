import type { MemoDraft } from '@/types/memo';
import { getPlainText, type TextBlock } from './markdown';
import { toOneLine } from './pickText';

/** 같은 문장에 단 메모들. */
export type MemoGroup = {
  /** 메모를 단 문장. 지문 전체에 단 메모면 null. */
  sentenceEn: string | null;
  /** 몇 번째 문단 아래에 보여 줄지. 지문 맨 아래면 -1. */
  blockIndex: number;
  /** 문단이 이 문장 하나뿐인지 */
  isWholeBlock: boolean;
  memos: MemoDraft[];
};

/**
 * 메모를 문장별로 묶고 보여 줄 자리를 정한다. 어디에 단 메모인지는 문장으로만 안다.
 * 본문에 그 문장이 없거나 지문 전체에 단 메모면 지문 맨 아래다.
 */
export const groupMemos = (blocks: TextBlock[], memos: MemoDraft[]): MemoGroup[] => {
  const texts = blocks.map((block) => toOneLine(getPlainText(block)));

  // 본문에 나온 순서. 본문에 없는 문장은 -1이라 맨 앞이고, 지문 전체에 단 것은 맨 뒤다.
  const getOrder = (sentenceEn: string | null) =>
    sentenceEn === null ? Infinity : texts.join('\n').indexOf(sentenceEn);

  return [...new Set(memos.map(({ sentenceEn }) => sentenceEn))]
    .toSorted((a, b) => getOrder(a) - getOrder(b))
    .map((sentenceEn) => ({
      sentenceEn,
      blockIndex: texts.findIndex(
        (text) => sentenceEn !== null && text.includes(sentenceEn),
      ),
      isWholeBlock: texts.some((text) => text === sentenceEn),
      memos: memos.filter((memo) => memo.sentenceEn === sentenceEn),
    }));
};
