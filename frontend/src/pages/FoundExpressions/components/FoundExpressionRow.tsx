import { ChevronDown } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { SentenceText } from '@/components/expression/SentenceText';
import { EXPRESSION_TYPE_LABEL } from '@/constants/expression';
import type { ExpressionType } from '@/types/expression';
import type { FoundExpression } from '@/utils/findExpressions';

type FoundExpressionRowProps = {
  row: FoundExpression;
  onChange: (changed: Partial<FoundExpression>) => void;
  errorMessage?: string;
};

/** 찾은 표현 하나. PC에서는 영어, 뜻, 종류가 한 줄이고 모바일에서는 뜻이 아래로 내려간다. */
export const FoundExpressionRow = ({
  row: { type, textEn, meaningKo, sources },
  onChange,
  errorMessage,
}: FoundExpressionRowProps) => {
  /** 엔터를 누르면 뜻 칸으로 간다. 영어에서 누르면 이 표현의 뜻, 뜻에서 누르면 다음 표현의 뜻이다. */
  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    // 한글을 조합하는 중에 누른 엔터는 글자를 끝내는 엔터다
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;

    event.preventDefault();
    const { currentTarget } = event;
    const thisRow = currentTarget.closest('li');
    const nextRow =
      currentTarget.name === 'textEn' ? thisRow : thisRow?.nextElementSibling;
    nextRow?.querySelector('input')?.focus();
  };

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 border-t border-border py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:gap-x-6 lg:py-5">
      <textarea
        name="textEn"
        aria-label="영어"
        rows={1}
        enterKeyHint="next"
        value={textEn}
        onChange={(event) => onChange({ textEn: event.target.value })}
        onKeyDown={handleKeyDown}
        className="-mx-2 field-sizing-content resize-none rounded-field px-2 py-2.5 text-[17px] font-semibold focus:bg-field"
      />
      <ul className="col-span-2 row-start-2 flex flex-col gap-2 text-[15px] text-muted lg:col-span-1">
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
      <input
        name="meaningKo"
        aria-label="뜻"
        placeholder="뜻"
        enterKeyHint="next"
        value={meaningKo}
        onChange={(event) => onChange({ meaningKo: event.target.value })}
        onKeyDown={handleKeyDown}
        className="col-span-2 row-start-3 mt-3 h-11.5 rounded-field bg-field px-3.5 text-[17px] lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0"
      />
      {/* 탭을 누르면 뜻 다음에 오게 여기 두고, 모바일에서는 영어 옆으로 올린다 */}
      <div className="relative col-start-2 row-start-1 lg:col-start-3">
        <select
          aria-label="종류"
          value={type}
          onChange={(event) =>
            onChange({ type: event.target.value as ExpressionType })
          }
          className="h-11.5 appearance-none pr-5 text-base text-muted"
        >
          {Object.entries(EXPRESSION_TYPE_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-muted" />
      </div>
      {errorMessage && (
        <p role="alert" className="col-span-full mt-1.5 text-[13px] text-danger">
          {errorMessage}
        </p>
      )}
    </li>
  );
};
