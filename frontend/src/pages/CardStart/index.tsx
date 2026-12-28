import { Link, useLocation, useNavigate } from 'react-router';
import { Button } from '@/components/common/Button';
import { getButtonStyles } from '@/components/common/buttonStyles';
import { PageHeader } from '@/components/layout/PageHeader';
import { EXPRESSION_TYPE_LABEL } from '@/constants/expression';
import { PAGE_PATH } from '@/constants/paths';
import { useCardOptions } from '@/hooks/useCardOptions';
import { useReviewCounts } from '@/queries/reviewQueries';
import type { ExpressionType } from '@/types/expression';
import { toggleItem } from '@/utils/array';

const TYPES = Object.keys(EXPRESSION_TYPE_LABEL) as ExpressionType[];
const MAX_CARDS = 500; // 서버가 한 번에 주는 최대 장수

export const CardStartPage = () => {
  const { options, changeOptions } = useCardOptions();
  const { pool, types, isKoFirst } = options;
  const { data: counts } = useReviewCounts(types);

  const navigate = useNavigate();
  const { search } = useLocation(); // 고른 것은 주소에 있어서 다음 화면에 그대로 넘긴다

  if (!counts) return null;

  const pools = [
    {
      value: 'TODAY',
      label: '오늘 복습',
      description: `복습할 때가 된 ${counts.today}장`,
    },
    {
      value: 'ALL',
      label: '전체 섞기',
      description: `저장한 표현 ${counts.all}장`,
    },
    {
      value: 'SCRIPT',
      label: '지문 고르기',
      description: '고른 지문의 표현만',
    },
    {
      value: 'MARKED',
      label: '자주 모르는 것',
      description: `별 2개 이상 ${counts.marked}장`,
    },
  ] as const;

  const selectedCount = {
    TODAY: counts.today,
    ALL: counts.all,
    SCRIPT: 0, // 지문을 고르기 전이라 아직 모른다
    MARKED: counts.marked,
  }[pool];

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-64px)] max-w-[568px] flex-col px-6 pb-5 lg:min-h-155">
      <PageHeader title="카드" />

      <fieldset className="pt-2">
        <legend className="sr-only">볼 카드</legend>
        {pools.map(({ value, label, description }) => (
          <label
            key={value}
            className="grid min-h-18 cursor-pointer grid-cols-[20px_minmax(0,1fr)] content-center items-center gap-x-3.5 gap-y-[3px] border-t border-border"
          >
            <input
              type="radio"
              name="pool"
              checked={pool === value}
              onChange={() => changeOptions({ pool: value })}
              className="row-span-2 size-5 accent-accent"
            />
            <span className="text-[17px] font-semibold">{label}</span>
            <span className="text-sm text-muted">{description}</span>
          </label>
        ))}
      </fieldset>

      <section className="border-t border-border pt-5.5 pb-6">
        <h2 className="mb-1 text-[17px] font-bold">카드에 넣을 종류</h2>
        <div className="flex justify-between">
          {TYPES.map((type) => (
            <label
              key={type}
              className="flex min-h-11 cursor-pointer items-center gap-[7px]"
            >
              <input
                type="checkbox"
                checked={types.includes(type)}
                onChange={() => changeOptions({ types: toggleItem(types, type) })}
                className="size-4.5 accent-accent"
              />
              {EXPRESSION_TYPE_LABEL[type]}
            </label>
          ))}
        </div>
        <label className="mt-1 flex min-h-11 cursor-pointer items-center justify-between">
          한국어 먼저 보기
          <input
            type="checkbox"
            checked={isKoFirst}
            onChange={() => changeOptions({ isKoFirst: !isKoFirst })}
            className="size-4.5 accent-accent"
          />
        </label>
      </section>

      {pool === 'SCRIPT' ? (
        <Link
          to={{ pathname: PAGE_PATH.card.scripts, search }}
          className={getButtonStyles('primary', 'mt-auto')}
        >
          지문 고르러 가기
        </Link>
      ) : (
        <Button
          onClick={() => navigate({ pathname: PAGE_PATH.card.play, search })}
          disabled={selectedCount === 0}
          className="mt-auto"
        >
          {Math.min(selectedCount, MAX_CARDS)}장 시작
        </Button>
      )}
    </main>
  );
};
