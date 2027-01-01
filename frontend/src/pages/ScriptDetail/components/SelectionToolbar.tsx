import { type MouseEvent, type RefObject, useEffect, useRef } from 'react';
import { type TextSelection, useTextSelection } from '../hooks/useTextSelection';

export type PickKind = 'expression' | 'sentence' | 'memo';

/** 버튼을 누르는 순간 고른 글자가 풀리지 않게 한다. */
const keepSelection = (event: MouseEvent) => event.preventDefault();

type SelectionToolbarProps = {
  /** 본문. 여기에서 고른 글자에만 나온다. */
  containerRef: RefObject<HTMLElement | null>;
  onPick: (kind: PickKind, selection: TextSelection) => void;
};

/** 본문에서 글자를 고르면 바로 아래에 나오는 버튼. */
export const SelectionToolbar = ({
  containerRef,
  onPick,
}: SelectionToolbarProps) => {
  const { textSelection, clearSelection } = useTextSelection(containerRef);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // 화면 맨 아래에서 고르면 버튼이 메뉴에 가린다. 가린 만큼만 올린다.
  useEffect(() => {
    toolbarRef.current?.scrollIntoView({ block: 'nearest' });
  }, [textSelection]);

  if (!textSelection) return null;

  const handlePick = (kind: PickKind) => {
    onPick(kind, textSelection);
    clearSelection();
  };

  return (
    // 손가락으로 고르면 글자 끝 아래에 손잡이가 달린다. 손잡이가 버튼을 덮지 않게 더 내린다.
    <div
      ref={toolbarRef}
      style={{ top: textSelection.bottom }}
      className="pointer-events-none absolute inset-x-0 flex scroll-mb-18 pt-2 lg:scroll-mb-2 pointer-coarse:pt-8"
    >
      {/* 고른 글자 바로 아래까지 밀어 주는 빈칸. 오른쪽 끝에서는 버튼이 들어갈 만큼 줄어든다. */}
      <div style={{ flexBasis: textSelection.left }} />
      <div className="pointer-events-auto flex shrink-0 rounded-field bg-field text-sm shadow-lg select-none">
        <button
          type="button"
          onMouseDown={keepSelection}
          onClick={() => handlePick('expression')}
          className="min-h-11 px-4 font-extrabold"
        >
          표현 저장
        </button>
        <button
          type="button"
          onMouseDown={keepSelection}
          onClick={() => handlePick('sentence')}
          className="min-h-11 px-4"
        >
          <span className="bg-marker-yellow py-1">문장 저장</span>
        </button>
        <button
          type="button"
          onMouseDown={keepSelection}
          onClick={() => handlePick('memo')}
          className="min-h-11 px-4"
        >
          메모
        </button>
      </div>
    </div>
  );
};
