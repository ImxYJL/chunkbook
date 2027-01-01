import type { KeyboardEvent } from 'react';
import { RadioGroup } from '@/components/common/RadioGroup';
import { SentenceText } from '@/components/expression/SentenceText';
import { EXPRESSION_TYPE_LABEL, IMPORTANCE_LABEL } from '@/constants/expression';
import type { FoundExpression } from '@/utils/findExpressions';

type FoundExpressionRowProps = {
  row: FoundExpression;
  onChange: (changed: Partial<FoundExpression>) => void;
  errorMessage?: string;
};

/** 찾은 표현 하나. 왼쪽은 영어와 출처 문장, 오른쪽은 뜻과 종류, 중요도다. 모바일에서는 위아래로 쌓인다. */
export const FoundExpressionRow = ({
  row: { type, textEn, meaningKo, importance, sources },
  onChange,
  errorMessage,
}: FoundExpressionRowProps) => {
  /** 엔터를 누르면 뜻 칸으로 간다. 영어에서 누르면 이 표현의 뜻, 나머지에서 누르면 다음 표현의 뜻이다. */
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // 한글을 조합하는 중에 누른 엔터는 글자를 끝내는 엔터다
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;

    event.preventDefault();
    const { currentTarget } = event;
    const thisRow = currentTarget.closest('li');
    const isInEnglish = currentTarget instanceof HTMLTextAreaElement;
    const row = isInEnglish ? thisRow : thisRow?.nextElementSibling;
    row?.querySelector('input')?.focus();
  };

  return (
    <li className="grid gap-x-6 gap-y-3 border-t border-border pt-4 pb-2 lg:grid-cols-2 lg:pt-5 lg:pb-4">
      <div className="flex min-w-0 flex-col">
        <textarea
          aria-label="영어"
          rows={1}
          enterKeyHint="next"
          value={textEn}
          onChange={(event) => onChange({ textEn: event.target.value })}
          onKeyDown={handleKeyDown}
          className="-mx-2 field-sizing-content resize-none rounded-field px-2 py-2.5 text-[17px] font-semibold focus:bg-field"
        />
        <ul className="flex flex-col gap-2 text-[15px] text-muted">
          {/* 형광펜은 표현이 곧 출처 문장이고 해석은 뜻 칸에 있어서, 똑같으면 또 보여 주지 않는다 */}
          {sources
            .filter(({ en }) => en !== textEn)
            .map(({ en, ko }) => (
              <li key={en} className="flex flex-col gap-1">
                <p>
                  <SentenceText>{en}</SentenceText>
                </p>
                {ko && <p>{ko}</p>}
              </li>
            ))}
        </ul>
      </div>
      <div>
        <input
          aria-label="뜻"
          placeholder="뜻"
          enterKeyHint="next"
          value={meaningKo}
          onChange={(event) => onChange({ meaningKo: event.target.value })}
          onKeyDown={handleKeyDown}
          className="h-11.5 w-full rounded-field bg-field px-3.5 text-[17px]"
        />
        {/* 한 줄에 다 들어가지 않는 폰에서는 중요도가 아랫줄로 내려간다 */}
        <div className="mt-1 flex flex-wrap justify-between">
          <RadioGroup
            label="종류"
            options={EXPRESSION_TYPE_LABEL}
            value={type}
            onChange={(value) => onChange({ type: value })}
            onKeyDown={handleKeyDown}
          />
          <RadioGroup
            label="중요도"
            options={IMPORTANCE_LABEL}
            value={`${importance}`}
            onChange={(value) => onChange({ importance: Number(value) })}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>
      {errorMessage && (
        <p role="alert" className="col-span-full text-[13px] text-danger">
          {errorMessage}
        </p>
      )}
    </li>
  );
};
