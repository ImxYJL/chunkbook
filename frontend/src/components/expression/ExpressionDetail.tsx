import { ChevronLeft, Pencil, X } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/common/Button';
import { Chip } from '@/components/common/Chip';
import { TagList } from '@/components/script/TagList';
import {
  EXPRESSION_TYPE_LABEL,
  IMPORTANCE_LABEL,
  PHRASAL_KIND_LABEL,
} from '@/constants/expression';
import { PAGE_PATH } from '@/constants/paths';
import { cn } from '@/lib/cn';
import type { Expression } from '@/types/expression';
import { formatReviewDate } from '@/utils/date';
import { CheckMarks } from './CheckMarks';
import { SentenceText } from './SentenceText';

const MAX_LEVEL = 5;

/** 출처 문장과 예문을 한 줄로 세운다. 지문 두 개에 똑같은 문장이 있으면 하나만 보여 준다. */
const getSentences = ({ sourceEn, sourceKo, examples }: Expression) => {
  const sentences = examples.map(({ en, ko }) => ({ en, ko }));
  if (sourceEn) sentences.unshift({ en: sourceEn, ko: sourceKo });

  return sentences.filter(
    ({ en }, index) => sentences.findIndex((other) => other.en === en) === index,
  );
};

const TYPE_CHIP_STYLE = 'bg-chip text-chip-foreground';

type ExpressionDetailProps = {
  /** 아직 불러오는 중이면 undefined. 그동안에도 닫을 수 있게 버튼은 보여 준다. */
  expression: Expression | undefined;
  onEdit: () => void;
  onClose: () => void;
};

export const ExpressionDetail = ({
  expression,
  onEdit,
  onClose,
}: ExpressionDetailProps) => (
  <>
    <header className="-mx-[11px] flex justify-end gap-2 lg:mb-3 lg:flex-row-reverse lg:justify-between">
      <Button
        variant="icon"
        aria-label="고치기"
        onClick={onEdit}
        disabled={!expression}
      >
        <Pencil className="size-5" />
      </Button>
      <Button variant="icon" aria-label="닫기" onClick={onClose}>
        <X className="size-[22px] lg:hidden" />
        <ChevronLeft className="size-[22px] max-lg:hidden" />
      </Button>
    </header>

    {expression && (
      <article>
        <h2
          className={cn(
            'text-[40px] leading-[1.1] font-bold tracking-[-0.04em] lg:text-[32px] lg:leading-[1.15]',
            expression.type === 'SENTENCE' &&
              'text-[25px] leading-[1.35] tracking-[-0.03em] lg:text-[22px] lg:leading-[1.4]',
          )}
        >
          {expression.textEn}
        </h2>
        <p className="mt-2 text-[19px] leading-[1.4] lg:text-lg">
          {expression.meaningKo}
        </p>

        <h3 className="mt-7 mb-3 text-[17px] font-bold">예문</h3>
        <ul className="flex flex-col gap-4">
          {getSentences(expression).map(({ en, ko }) => (
            <li key={en} className="text-[17px] leading-normal lg:text-base">
              <SentenceText>{en}</SentenceText>
              {ko && <p className="mt-1.5 text-sm text-muted">{ko}</p>}
            </li>
          ))}
        </ul>

        <dl className="mt-7 grid grid-cols-[72px_minmax(0,1fr)] gap-y-2.5 border-t border-border pt-4.5 text-sm leading-[26px] [&_dt]:text-muted">
          <dt>종류</dt>
          <dd className="flex gap-1.5">
            <Chip className={TYPE_CHIP_STYLE}>
              {EXPRESSION_TYPE_LABEL[expression.type]}
            </Chip>
            {expression.phrasalKind && (
              <Chip className={TYPE_CHIP_STYLE}>
                {PHRASAL_KIND_LABEL[expression.phrasalKind]}
              </Chip>
            )}
          </dd>
          <dt>중요도</dt>
          <dd>{IMPORTANCE_LABEL[expression.importance]}</dd>
          {expression.tags.length > 0 && (
            <>
              <dt>주제</dt>
              <dd>
                <TagList tags={expression.tags} />
              </dd>
            </>
          )}
          <dt>모르겠다</dt>
          <dd>
            {expression.checkCount > 0 ? (
              <CheckMarks count={expression.checkCount} />
            ) : (
              '0'
            )}
          </dd>
          <dt>복습</dt>
          <dd>
            레벨 {expression.level} / {MAX_LEVEL},{' '}
            {formatReviewDate(expression.nextReviewAt)}
          </dd>
          {expression.script && (
            <>
              <dt>출처</dt>
              <dd>
                <Link
                  to={PAGE_PATH.script.detail(expression.script.id)}
                  className="underline underline-offset-3"
                >
                  {expression.script.title}
                </Link>
              </dd>
            </>
          )}
        </dl>
      </article>
    )}
  </>
);
