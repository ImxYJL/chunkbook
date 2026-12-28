import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/common/Button';
import { ExpressionPanel } from '@/components/expression/ExpressionPanel';
import { PageHeader } from '@/components/layout/PageHeader';
import { NoScripts } from '@/components/script/NoScripts';
import { ScriptEmoji } from '@/components/script/ScriptEmoji';
import { PAGE_PATH } from '@/constants/paths';
import { useCardOptions } from '@/hooks/useCardOptions';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { cn } from '@/lib/cn';
import { useLogout } from '@/queries/authQueries';
import { useHome } from '@/queries/homeQueries';
import { useReviewCounts } from '@/queries/reviewQueries';
import { PickLink } from './components/PickLink';
import { ReviewGrass } from './components/ReviewGrass';

type SectionProps = {
  title: string;
  className?: string;
  children: ReactNode;
};

const Section = ({ title, className, children }: SectionProps) => (
  <section className={cn('border-t border-border py-5.5 lg:py-7.5', className)}>
    <h2 className="mb-2 text-[17px] font-bold">{title}</h2>
    {children}
  </section>
);

export const HomePage = () => {
  const isDesktop = useIsDesktop();
  const { data: home } = useHome();
  // 카드 고르기에 처음 들어갔을 때와 같은 조건으로 센다. 누르고 들어가도 장수가 같다.
  const { options } = useCardOptions();
  const { data: counts } = useReviewCounts(options.types);
  const { mutate: logout, isPending } = useLogout();

  return (
    <main className="mx-auto max-w-[880px] px-6 lg:px-0">
      <PageHeader title="홈">
        <Button variant="text" onClick={() => logout()} disabled={isPending}>
          로그아웃
        </Button>
      </PageHeader>

      {home && counts && (
        <>
          <Link
            to={PAGE_PATH.card.start}
            className="flex flex-col gap-3 pt-1.5 pb-5.5 lg:gap-3.5 lg:pt-3.5 lg:pb-7.5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold">오늘 복습</h2>
              <span className="flex items-center gap-1">
                {counts.today}장
                <ChevronRight className="-mr-1.5 size-4.5" />
              </span>
            </div>
            <ReviewGrass days={home.dailyReviews} />
          </Link>

          {/* PC에서는 나란히 놓고, 위의 선은 하나로 잇는다. 둘 다 없으면 선도 없다. */}
          <div className="empty:hidden lg:grid lg:grid-cols-2 lg:gap-x-16 lg:border-t lg:border-border">
            {home.sentences.length > 0 && (
              <Section title="오늘의 문장" className="lg:border-t-0">
                <ul className="list-disc pl-[17px] marker:text-bullet">
                  {home.sentences.map(({ id, textEn }) => (
                    <li key={id}>
                      <PickLink id={id} className="block py-[5px]">
                        {textEn}
                      </PickLink>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {home.expressions.length > 0 && (
              <Section title="오늘의 표현" className="lg:border-t-0">
                <ul>
                  {home.expressions.map(({ id, textEn, meaningKo }) => (
                    <li key={id}>
                      <PickLink
                        id={id}
                        className="grid grid-cols-2 items-baseline gap-x-4 py-[5px]"
                      >
                        <span className="font-semibold">{textEn}</span>
                        <span className="text-muted">{meaningKo}</span>
                      </PickLink>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>

          {home.scripts.length === 0 ? (
            <NoScripts />
          ) : (
            <Section title="최근 본 지문">
              <ul>
                {home.scripts.map(({ id, title, emoji }) => (
                  <li key={id}>
                    <Link
                      to={PAGE_PATH.script.detail(id)}
                      className="flex min-h-8.5 items-center gap-2.5"
                    >
                      <ScriptEmoji emoji={emoji} />
                      <span className="truncate">{title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </>
      )}

      {!isDesktop && <ExpressionPanel />}
    </main>
  );
};
