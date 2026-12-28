import { useState } from 'react';
import { TextTabs } from '@/components/common/TextTabs';
import { cn } from '@/lib/cn';
import type { Script } from '@/types/script';
import { parseMarkdown } from '@/utils/markdown';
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

  const enBlocks = parseMarkdown(script.bodyMd);
  const koBlocks = parseMarkdown(script.translationKo ?? '');
  const hasTranslation = koBlocks.length > 0;

  const showsEn = view !== 'ko';
  const showsKo = view !== 'en';
  const rowCount = Math.max(
    showsEn ? enBlocks.length : 0,
    showsKo ? koBlocks.length : 0,
  );

  return (
    <article>
      <h1 className="mt-2 text-[25px] leading-[1.35] font-bold tracking-[-0.03em] lg:mt-3.5 lg:text-3xl lg:leading-[1.35]">
        {script.title}
      </h1>
      {hasTranslation && (
        <TextTabs
          options={VIEW_TABS}
          value={view}
          onChange={setView}
          className="mt-3"
        />
      )}
      <div className="mt-3 flex flex-col gap-6">
        {Array.from({ length: rowCount }, (_, index) => (
          <div
            key={index}
            className={cn(
              'grid grid-cols-1 gap-2',
              view === 'both' && 'lg:grid-cols-2 lg:gap-8',
            )}
          >
            {showsEn && enBlocks[index] && <TextBlockView block={enBlocks[index]} />}
            {showsKo && koBlocks[index] && (
              <TextBlockView
                block={koBlocks[index]}
                className={cn(view === 'both' && 'text-base text-muted')}
              />
            )}
          </div>
        ))}
      </div>
    </article>
  );
};
