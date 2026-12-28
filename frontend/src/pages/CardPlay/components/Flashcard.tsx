import { useState } from 'react';
import { SentenceText } from '@/components/expression/SentenceText';
import { EXPRESSION_TYPE_LABEL } from '@/constants/expression';
import { cn } from '@/lib/cn';
import type { ReviewCard } from '@/types/review';

/** 영어 글자 크기. 위에서부터 보고 글자 수가 맞는 첫 번째 것을 쓴다. 휴대폰에서 단어 중간이 잘리지 않게 골랐다. */
const EN_SIZES = [
  { maxLength: 12, maxWordLength: 8, styles: 'text-[68px]/[1.1] lg:text-[88px]' },
  { maxLength: 30, maxWordLength: 10, styles: 'text-[54px]/[1.1] lg:text-[88px]' },
  { maxLength: 60, maxWordLength: 16, styles: 'text-[40px]/[1.15] lg:text-[60px]' },
  {
    maxLength: Infinity,
    maxWordLength: Infinity,
    styles: 'text-[28px]/[1.3] tracking-[-0.03em] lg:text-[40px]',
  },
];

const getEnStyles = (textEn: string) => {
  const longestWordLength = Math.max(
    ...textEn.split(' ').map((word) => word.length),
  );
  return EN_SIZES.find(
    ({ maxLength, maxWordLength }) =>
      textEn.length <= maxLength && longestWordLength <= maxWordLength,
  )?.styles;
};

type FlashcardProps = {
  card: ReviewCard;
  isKoFirst: boolean;
};

/** 카드 한 장. 어디를 눌러도 뒷면이 열리고, 다시 누르면 닫힌다. */
export const Flashcard = ({ card, isKoFirst }: FlashcardProps) => {
  const { type, textEn, meaningKo, sentenceEn, sentenceKo, script } = card;
  const [isOpen, setIsOpen] = useState(false);

  // 문장을 통째로 저장한 표현은 출처 문장이 표현과 똑같다. 한 번만 보여 준다.
  const hasOwnSentence = sentenceEn.replaceAll('**', '') !== textEn;

  const korean = (
    <span
      className={cn(
        'font-medium',
        meaningKo.length > 40
          ? 'text-[22px]/[1.4] lg:text-[26px]'
          : 'text-[30px]/[1.3] lg:text-[34px]',
      )}
    >
      {meaningKo}
    </span>
  );
  const english = (
    <span className={cn('font-bold tracking-[-0.05em]', getEnStyles(textEn))}>
      {textEn}
    </span>
  );

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-full w-full flex-col justify-center gap-7 px-6 text-center text-balance"
      >
        <span className="flex flex-col gap-3">
          <span className="text-[15px] text-card-muted">
            {EXPRESSION_TYPE_LABEL[type]}
          </span>
          {isKoFirst ? korean : english}
        </span>

        {isOpen ? (
          <>
            {isKoFirst ? english : korean}
            <span className="mx-auto mt-1 flex w-full max-w-70 flex-col gap-2.5 text-sm text-card-muted lg:max-w-160">
              {hasOwnSentence && (
                <span className="text-lg leading-[1.6] text-foreground lg:text-[21px]">
                  <SentenceText>{sentenceEn}</SentenceText>
                </span>
              )}
              {hasOwnSentence && sentenceKo && (
                <span className="text-[15px] leading-normal">{sentenceKo}</span>
              )}
              {script && <span>{script.title}</span>}
            </span>
          </>
        ) : (
          <span className="text-[15px] text-card-muted">눌러서 답 보기</span>
        )}
      </button>
    </div>
  );
};
