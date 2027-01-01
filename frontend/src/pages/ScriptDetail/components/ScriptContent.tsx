import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { LeaveDialog } from '@/components/common/LeaveDialog';
import { TextTabs } from '@/components/common/TextTabs';
import { TagList } from '@/components/script/TagList';
import { DEFAULT_IMPORTANCE } from '@/constants/expression';
import { useExpressionPanel } from '@/hooks/useExpressionPanel';
import { useLeaveGuard } from '@/hooks/useLeaveGuard';
import { cn } from '@/lib/cn';
import type { Script } from '@/types/script';
import { groupMemos } from '@/utils/groupMemos';
import { getPairedText, getPlainText, parseMarkdown } from '@/utils/markdown';
import { markExpressions } from '@/utils/markExpressions';
import {
  guessType,
  pickExpression,
  pickSentence,
  pickTranslation,
} from '@/utils/pickText';
import { useDraftMemo } from '../hooks/useDraftMemo';
import type { TextSelection } from '../hooks/useTextSelection';
import { MemoCallout } from './MemoCallout';
import { type PickKind, SelectionToolbar } from './SelectionToolbar';
import { TextBlockView } from './TextBlockView';

const VIEW_TABS = [
  { value: 'en', label: '영어' },
  { value: 'ko', label: '한국어' },
  { value: 'both', label: '나란히' },
] as const;

type ScriptContentProps = {
  script: Script;
};

export const ScriptContent = ({ script }: ScriptContentProps) => {
  const [view, setView] = useState<(typeof VIEW_TABS)[number]['value']>('en');
  const bodyRef = useRef<HTMLDivElement>(null);
  const { openDraft } = useExpressionPanel();
  const draftMemo = useDraftMemo(script);
  const { blocker } = useLeaveGuard(draftMemo.hasChanges);

  const enBlocks = markExpressions(parseMarkdown(script.bodyMd), script.expressions);
  const koBlocks = markExpressions(parseMarkdown(script.translationKo ?? ''), []);
  const hasTranslation = koBlocks.length > 0;

  const showsEn = view !== 'ko';
  const showsKo = view !== 'en';
  const rowCount = Math.max(
    showsEn ? enBlocks.length : 0,
    showsKo ? koBlocks.length : 0,
  );

  const memoGroups = groupMemos(enBlocks, draftMemo.memos);
  const renderMemos = (blockIndex: number) =>
    memoGroups
      .filter((group) => group.blockIndex === blockIndex)
      .map((group) => (
        <MemoCallout key={group.sentenceEn} group={group} draftMemo={draftMemo} />
      ));

  const handlePick = (kind: PickKind, { blockIndex, range }: TextSelection) => {
    const textEn = getPlainText(enBlocks[blockIndex]);
    const picked =
      kind === 'expression'
        ? pickExpression(textEn, range)
        : pickSentence(textEn, range);
    if (!picked) return;

    if (kind === 'memo') {
      draftMemo.openDraft({ id: null, sentenceEn: picked.textEn, contentMd: '' });
      return;
    }

    const textKo = getPairedText(enBlocks, koBlocks, blockIndex);
    const translation = pickTranslation(textEn, textKo, range);

    openDraft({
      ...picked,
      type: kind === 'sentence' ? 'SENTENCE' : guessType(picked.textEn),
      phrasalKind: null,
      meaningKo: kind === 'sentence' ? translation : '',
      importance: DEFAULT_IMPORTANCE,
      scriptId: script.id,
      sourceKo: translation,
      examples: [],
    });
  };

  return (
    <article>
      <h1 className="mt-2 text-[25px] leading-[1.35] font-bold tracking-[-0.03em] lg:mt-3.5 lg:text-3xl lg:leading-[1.35]">
        {script.title}
      </h1>
      {script.tags.length > 0 && (
        <TagList tags={script.tags} className="mt-2.5 lg:mt-3" />
      )}
      {hasTranslation && (
        <TextTabs
          options={VIEW_TABS}
          value={view}
          onChange={setView}
          className="mt-3"
        />
      )}
      <div
        ref={bodyRef}
        className={cn(
          'relative flex flex-col gap-6 selection:bg-selection',
          hasTranslation ? 'mt-3' : 'mt-5',
        )}
      >
        {Array.from({ length: rowCount }, (_, index) => (
          <div key={index}>
            <div
              className={cn(
                'grid grid-cols-1 gap-2',
                view === 'both' && 'lg:grid-cols-2 lg:gap-8',
              )}
            >
              {showsEn && enBlocks[index] && (
                <TextBlockView block={enBlocks[index]} data-block-index={index} />
              )}
              {showsKo && koBlocks[index] && (
                <TextBlockView
                  block={koBlocks[index]}
                  className={cn(view === 'both' && 'text-base text-muted')}
                />
              )}
            </div>
            {/* 영어 문장에 단 메모라서 한국어만 볼 때는 숨긴다 */}
            {showsEn && renderMemos(index)}
          </div>
        ))}
        {/* 보기를 바꾸면 글자의 자리가 달라지니 버튼을 숨긴다 */}
        <SelectionToolbar key={view} containerRef={bodyRef} onPick={handlePick} />
      </div>

      <div className="mt-8">
        {renderMemos(-1)}
        <Button
          variant="text"
          onClick={() =>
            draftMemo.openDraft({ id: null, sentenceEn: null, contentMd: '' })
          }
          className="flex items-center gap-1.5"
        >
          <Plus className="size-4.5" />
          지문 메모 추가
        </Button>
      </div>
      <LeaveDialog blocker={blocker} />
    </article>
  );
};
