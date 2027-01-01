import { cn } from '@/lib/cn';
import type { MemoGroup } from '@/utils/groupMemos';
import { parseMemo } from '@/utils/markdown';
import { markExpressions } from '@/utils/markExpressions';
import type { DraftMemo } from '../hooks/useDraftMemo';
import { MemoForm } from './MemoForm';
import { TextBlockView } from './TextBlockView';

type MemoCalloutProps = {
  group: MemoGroup;
  draftMemo: DraftMemo;
};

/** 같은 문장에 단 메모를 모은 상자. 메모를 누르면 그 자리에서 고친다. */
export const MemoCallout = ({
  group: { sentenceEn, blockIndex, isWholeBlock, memos },
  draftMemo: {
    draft,
    openDraft,
    closeDraft,
    changeDraft,
    saveDraft,
    deleteDraft,
    isPending,
    error,
  },
}: MemoCalloutProps) => (
  <div className="mt-3 rounded-field bg-selected px-4 py-1">
    {sentenceEn && !isWholeBlock && (
      <p
        className={cn(
          'pt-2 text-sm text-muted',
          // 본문에서 사라진 문장은 여기에만 있으니 줄이지 않는다
          blockIndex !== -1 && 'truncate',
        )}
      >
        {sentenceEn}
      </p>
    )}
    <ul>
      {memos.map((memo) => (
        <li key={memo.id}>
          {memo.id === draft?.id ? (
            <MemoForm
              value={draft.contentMd}
              onChange={changeDraft}
              onSubmit={saveDraft}
              onCancel={closeDraft}
              onDelete={draft.id === null ? undefined : deleteDraft}
              disabled={isPending}
              error={error}
            />
          ) : (
            <button
              type="button"
              onClick={() => openDraft(memo)}
              className="block min-h-11 w-full rounded-field py-2 text-left"
            >
              {markExpressions(parseMemo(memo.contentMd), []).map((block, index) => (
                <TextBlockView
                  key={index}
                  as="span"
                  block={block}
                  className="block text-[15px] leading-[1.7] lg:text-base lg:leading-[1.7]"
                />
              ))}
            </button>
          )}
        </li>
      ))}
    </ul>
  </div>
);
