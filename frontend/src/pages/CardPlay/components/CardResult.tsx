import { Button } from '@/components/common/Button';
import { REVIEW_RESULT_LABEL } from '@/constants/review';
import type { ReviewResult } from '@/types/review';

const RESULTS = Object.keys(REVIEW_RESULT_LABEL) as ReviewResult[];

type CardResultProps = {
  /** 넘긴 카드마다 누른 것. 처음부터 볼 카드가 없었으면 비어 있다. */
  results: ReviewResult[];
  onClose: () => void;
};

/** 카드를 다 넘긴 뒤에 나오는 화면. */
export const CardResult = ({ results, onClose }: CardResultProps) => (
  <main className="flex flex-col items-center px-6 pt-[32dvh] text-center">
    {results.length === 0 ? (
      <p>볼 카드가 없어요.</p>
    ) : (
      <>
        <h1 className="text-[25px] font-bold tracking-[-0.03em]">
          {results.length}장을 다 봤어요.
        </h1>
        <p className="mt-2 text-muted">
          {RESULTS.map((result) => {
            const count = results.filter((it) => it === result).length;
            return `${REVIEW_RESULT_LABEL[result]} ${count}`;
          }).join(', ')}
        </p>
      </>
    )}
    <Button onClick={onClose} className="mt-8">
      돌아가기
    </Button>
  </main>
);
