import { Check, Minus, QuestionMark, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { PAGE_PATH } from '@/constants/paths';
import { REVIEW_RESULT_LABEL } from '@/constants/review';
import { useCardOptions } from '@/hooks/useCardOptions';
import { useGoBack } from '@/hooks/useGoBack';
import { cn } from '@/lib/cn';
import { useCreateReview, useReviewCards } from '@/queries/reviewQueries';
import type { ReviewResult } from '@/types/review';
import { CardResult } from './components/CardResult';
import { Flashcard } from './components/Flashcard';

/** 카드의 바탕색. 넘길 때마다 돌아가며 쓴다. */
const CARD_COLORS = [
  'bg-card-blue',
  'bg-card-green',
  'bg-card-pink',
  'bg-card-yellow',
];

const ANSWERS = [
  { result: 'UNKNOWN', Icon: QuestionMark },
  { result: 'PASS', Icon: Minus },
  { result: 'KNOWN', Icon: Check },
] as const;

const DOUBLE_TAP_TIME = 300;

export const CardPlayPage = () => {
  const { options } = useCardOptions();
  const { isKoFirst, ...filter } = options;
  const { data: cards } = useReviewCards(filter);
  const { mutate: createReview, isPending } = useCreateReview();
  const goBack = useGoBack(PAGE_PATH.card.start);

  // 넘긴 카드마다 누른 것. 개수가 곧 지금 몇 번째 카드인지다.
  const [results, setResults] = useState<ReviewResult[]>([]);
  const answeredAtRef = useRef(0);

  if (!cards) return null;

  const index = results.length;
  if (index === cards.length) {
    return <CardResult results={results} onClose={goBack} />;
  }

  const card = cards[index];

  const handleAnswer = (result: ReviewResult) => {
    // 실수로 두 번 눌렀을 때 아직 보지도 않은 다음 카드까지 채점하지 않는다
    const isDoubleTap = Date.now() - answeredAtRef.current < DOUBLE_TAP_TIME;
    if (isPending || isDoubleTap) return;

    answeredAtRef.current = Date.now();
    createReview(
      { expressionId: card.id, result },
      // 저장된 뒤에 다음 카드로 간다. 실패하면 그 카드가 그대로 있어서 다시 누르면 된다.
      { onSuccess: () => setResults([...results, result]) },
    );
  };

  return (
    <div className="2xl:flex 2xl:h-dvh 2xl:items-center 2xl:justify-center">
      <main
        className={cn(
          'flex h-dvh flex-col 2xl:h-180 2xl:max-h-full 2xl:w-280 2xl:overflow-hidden 2xl:rounded-2xl',
          CARD_COLORS[index % CARD_COLORS.length],
        )}
      >
        <header className="flex h-14 shrink-0 items-center justify-between px-6 text-sm text-card-muted lg:h-20 lg:px-8">
          <Button
            variant="icon"
            aria-label="그만하기"
            onClick={goBack}
            className="-ml-[11px] text-card-muted"
          >
            <X className="size-[22px] lg:size-6" />
          </Button>
          {index + 1} / {cards.length}
        </header>

        {/* key가 바뀌면 새로 그려서, 다음 카드는 닫힌 채로 나온다 */}
        <Flashcard key={card.id} card={card} isKoFirst={isKoFirst} />

        <div
          className={cn(
            'flex h-32 shrink-0 justify-center gap-8 lg:h-37 lg:gap-12',
            'transition-opacity',
            isPending && 'opacity-40 delay-300', // 저장이 늦어질 때만 흐려진다
          )}
        >
          {ANSWERS.map(({ result, Icon }) => (
            <button
              key={result}
              type="button"
              aria-label={REVIEW_RESULT_LABEL[result]}
              onClick={() => handleAnswer(result)}
              className="flex size-18 items-center justify-center rounded-full hover:bg-foreground/8 active:bg-foreground/14"
            >
              <Icon className="size-8 stroke-2" />
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};
