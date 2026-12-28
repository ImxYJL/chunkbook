import { type RefObject, useEffect, useState } from 'react';
import type { TextRange } from '@/utils/pickText';

export type TextSelection = {
  /** 몇 번째 문단인지 */
  blockIndex: number;
  /** 그 문단에서 몇 번째 글자부터 몇 번째 글자까지인지 */
  range: TextRange;
  /** 고른 글자의 마지막 줄이 있는 자리. 본문의 왼쪽 위를 기준으로 한다. */
  left: number;
  bottom: number;
};

// 고르는 동안에는 기다렸다가 멈추면 알린다. 휴대폰에서는 버튼을 누르는 순간 고른 것이 먼저
// 풀리기도 하는데, 그때도 버튼이 바로 사라지지 않아서 눌린다.
const SELECTION_DELAY = 250;

const readSelection = (container: HTMLElement): TextSelection | null => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return null;

  const picked = selection.getRangeAt(0).cloneRange();
  const { startContainer } = picked;
  const startElement =
    startContainer instanceof Element
      ? startContainer
      : startContainer.parentElement;
  const block = startElement?.closest<HTMLElement>('[data-block-index]');
  if (!block || !container.contains(block)) return null;

  // 여러 문단에 걸쳐 고르면 첫 문단까지만 쓴다.
  if (!block.contains(picked.endContainer)) picked.setEndAfter(block.lastChild!);

  const before = document.createRange();
  before.setStart(block, 0);
  before.setEnd(startContainer, picked.startOffset);
  const start = before.toString().length;

  const lastLine = [...picked.getClientRects()].at(-1);
  if (!lastLine) return null;
  const containerRect = container.getBoundingClientRect();

  return {
    blockIndex: Number(block.dataset.blockIndex),
    range: { start, end: start + picked.toString().length },
    left: lastLine.left - containerRect.left,
    bottom: lastLine.bottom - containerRect.top,
  };
};

/** 본문에서 지금 고른 글자를 알려 준다. 고른 것이 없으면 textSelection이 null이다. */
export const useTextSelection = (containerRef: RefObject<HTMLElement | null>) => {
  const [textSelection, setTextSelection] = useState<TextSelection | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const handleSelectionChange = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (containerRef.current) {
          setTextSelection(readSelection(containerRef.current));
        }
      }, SELECTION_DELAY);
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [containerRef]);

  const clearSelection = () => {
    window.getSelection()?.removeAllRanges();
    setTextSelection(null);
  };

  return { textSelection, clearSelection };
};
