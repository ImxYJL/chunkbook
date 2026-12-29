import { useRef, useState } from 'react';
import { TextTabs } from '@/components/common/TextTabs';
import { TagList } from '@/components/script/TagList';
import { useExpressionPanel } from '@/hooks/useExpressionPanel';
import { cn } from '@/lib/cn';
import type { Script } from '@/types/script';
import { getPlainText, parseMarkdown } from '@/utils/markdown';
import { markExpressions } from '@/utils/markExpressions';
import { pickExpression, pickSentence, pickTranslation } from '@/utils/pickText';
import type { TextSelection } from '../hooks/useTextSelection';
import { type PickKind, SelectionToolbar } from './SelectionToolbar';
import { TextBlockView } from './TextBlockView';

const VIEW_TABS = [
  { value: 'en', label: '영어' },
  { value: 'ko', label: '한국어' },
  { value: 'both', label: '나란히' },
] as const;

/** 저장 폼에 미리 골라 둘 종류. 한 단어면 단어, 아니면 청크이고 폼에서 바꿀 수 있다. */
const getDefaultType = (kind: PickKind, textEn: string) => {
  if (kind === 'sentence') return 'SENTENCE';
  return textEn.includes(' ') ? 'CHUNK' : 'WORD';
};

type ScriptContentProps = {
  script: Script;
};

export const ScriptContent = ({ script }: ScriptContentProps) => {
  const [view, setView] = useState<(typeof VIEW_TABS)[number]['value']>('en');
  const bodyRef = useRef<HTMLDivElement>(null);
  const { openDraft } = useExpressionPanel();

  const enBlocks = markExpressions(parseMarkdown(script.bodyMd), script.expressions);
  const koBlocks = markExpressions(parseMarkdown(script.translationKo ?? ''), []);
  const hasTranslation = koBlocks.length > 0;

  const showsEn = view !== 'ko';
  const showsKo = view !== 'en';
  const rowCount = Math.max(
    showsEn ? enBlocks.length : 0,
    showsKo ? koBlocks.length : 0,
  );

  const handlePick = (kind: PickKind, { blockIndex, range }: TextSelection) => {
    const textEn = getPlainText(enBlocks[blockIndex]);
    const picked =
      kind === 'expression'
        ? pickExpression(textEn, range)
        : pickSentence(textEn, range);
    if (!picked) return;

    // 문단 수가 다르면 어느 문단이 짝인지 알 수 없다
    const textKo =
      enBlocks.length === koBlocks.length ? getPlainText(koBlocks[blockIndex]) : '';
    const translation = pickTranslation(textEn, textKo, range);

    openDraft({
      ...picked,
      type: getDefaultType(kind, picked.textEn),
      phrasalKind: null,
      meaningKo: kind === 'sentence' ? translation : '',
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
          <div
            key={index}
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
        ))}
        {/* 보기를 바꾸면 글자의 자리가 달라지니 버튼을 숨긴다 */}
        <SelectionToolbar key={view} containerRef={bodyRef} onPick={handlePick} />
      </div>
    </article>
  );
};
