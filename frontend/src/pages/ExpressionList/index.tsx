import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { ExpressionFilter } from '@/apis/expressionApi';
import { Button } from '@/components/common/Button';
import { getButtonStyles } from '@/components/common/buttonStyles';
import { MoreButton } from '@/components/common/MoreButton';
import { TextTabs } from '@/components/common/TextTabs';
import { ExpressionPanel } from '@/components/expression/ExpressionPanel';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  DEFAULT_IMPORTANCE,
  EXPRESSION_TYPE_LABEL,
  IMPORTANCE_LABEL,
} from '@/constants/expression';
import { PAGE_PATH } from '@/constants/paths';
import { useExpressionPanel } from '@/hooks/useExpressionPanel';
import { useCheckExpressions, useExpressions } from '@/queries/expressionQueries';
import { useScript, useScripts } from '@/queries/scriptQueries';
import { toggleItem } from '@/utils/array';
import type { RowOptions } from './components/ExpressionRow';
import { ExpressionSection } from './components/ExpressionSection';
import { ViewToggle } from './components/ViewToggle';

const TYPE_TABS = [
  { value: 'ALL', label: '전체' },
  { value: 'PHRASAL_VERB', label: EXPRESSION_TYPE_LABEL.PHRASAL_VERB },
  { value: 'CHUNK', label: EXPRESSION_TYPE_LABEL.CHUNK },
  { value: 'WORD', label: EXPRESSION_TYPE_LABEL.WORD },
  { value: 'SENTENCE', label: EXPRESSION_TYPE_LABEL.SENTENCE },
] as const;

type SectionsProps = RowOptions & {
  /** 고른 종류와 중요도 */
  filter: ExpressionFilter;
};

/** 최근 지문부터 지문별로 묶은 표현. */
const AllSections = ({ filter, ...rowOptions }: SectionsProps) => {
  const query = useScripts();

  return (
    <>
      {query.data
        ?.filter(({ expressionCount }) => expressionCount > 0)
        .map(({ id, title }) => (
          <ExpressionSection
            key={id}
            title={title}
            filter={{ ...filter, scriptId: id }}
            {...rowOptions}
          />
        ))}
      <MoreButton query={query} />
      {query.data && !query.hasNextPage && (
        <ExpressionSection
          title="지문 없는 표현"
          filter={{ ...filter, withoutScript: true }}
          {...rowOptions}
        />
      )}
    </>
  );
};

/** 지문 화면의 "이 지문의 표현"에서 들어왔을 때. */
const ScriptSection = ({
  scriptId,
  filter,
  ...rowOptions
}: SectionsProps & { scriptId: number }) => {
  const { data: script } = useScript(scriptId);

  return (
    <>
      {script && (
        <ExpressionSection
          title={script.title}
          filter={{ ...filter, scriptId }}
          {...rowOptions}
        />
      )}
      <Link
        to={PAGE_PATH.expression.list}
        className={getButtonStyles('text', 'mx-auto flex w-fit items-center px-6')}
      >
        전체 단어장 보기
      </Link>
    </>
  );
};

export const ExpressionListPage = () => {
  const [searchParams] = useSearchParams();
  const scriptId = Number(searchParams.get('scriptId')) || undefined;

  const [type, setType] = useState<(typeof TYPE_TABS)[number]['value']>('ALL');
  const [minImportance, setMinImportance] = useState<number>();
  const [hiddenSide, setHiddenSide] = useState<RowOptions['hiddenSide']>(null);
  const [isKoFirst, setIsKoFirst] = useState(false);
  const [checkedIds, setCheckedIds] = useState<number[] | null>(null);

  const { openDraft } = useExpressionPanel();
  const { mutate: checkExpressions, isPending: isChecking } = useCheckExpressions();

  const types = type === 'ALL' ? undefined : type;
  const filter = { types, minImportance };
  // 지문마다 따로 부르기 때문에 모두 비었는지는 여기서 모른다. 하나라도 있는지만 따로 묻는다.
  const { data: firstExpression } = useExpressions({
    ...filter,
    scriptId,
    limit: 1,
  });
  const isEmpty = firstExpression?.length === 0;

  const toggleHiddenSide = (side: 'en' | 'ko') =>
    setHiddenSide(hiddenSide === side ? null : side);

  const toggleImportance = (importance: number) =>
    setMinImportance(minImportance === importance ? undefined : importance);

  const handleCheck = (id: number) =>
    setCheckedIds((prev) => toggleItem(prev ?? [], id));

  const handleAdd = () =>
    openDraft({
      type: types ?? 'CHUNK',
      phrasalKind: null,
      textEn: '',
      meaningKo: '',
      importance: DEFAULT_IMPORTANCE,
      scriptId: null,
      sourceEn: '',
      sourceKo: '',
      examples: [{ id: null, en: '', ko: '' }],
    });

  const sectionsProps = {
    filter,
    hiddenSide,
    isKoFirst,
    checkedIds,
    onCheck: handleCheck,
  };

  return (
    <div className="lg:flex">
      <main className="mx-auto w-full max-w-[960px] min-w-0 px-6 pb-24 lg:px-10">
        <PageHeader title="단어장">
          <div className="-mr-[11px] flex">
            <Button
              variant="text"
              onClick={() => setCheckedIds(checkedIds ? null : [])}
              className={
                checkedIds
                  ? 'px-3 font-semibold text-foreground'
                  : 'px-3 text-foreground'
              }
            >
              {checkedIds ? '취소' : '별 체크'}
            </Button>
            {!checkedIds && (
              <Button variant="icon" aria-label="표현 추가" onClick={handleAdd}>
                <Plus className="size-[22px]" />
              </Button>
            )}
          </div>
        </PageHeader>

        <div className="pb-4 lg:flex lg:flex-wrap lg:justify-between lg:gap-x-6">
          <TextTabs options={TYPE_TABS} value={type} onChange={setType} />
          <div className="flex gap-2 max-lg:-mx-6 max-lg:overflow-x-auto max-lg:px-6">
            <ViewToggle
              isOn={hiddenSide === 'ko'}
              onClick={() => toggleHiddenSide('ko')}
            >
              뜻 가리기
            </ViewToggle>
            <ViewToggle
              isOn={hiddenSide === 'en'}
              onClick={() => toggleHiddenSide('en')}
            >
              영어 가리기
            </ViewToggle>
            <ViewToggle isOn={isKoFirst} onClick={() => setIsKoFirst(!isKoFirst)}>
              한국어 먼저
            </ViewToggle>
            {/* 중요를 누르면 필수도 같이 보인다 */}
            {[2, 3].map((importance) => (
              <ViewToggle
                key={importance}
                isOn={minImportance === importance}
                onClick={() => toggleImportance(importance)}
              >
                {IMPORTANCE_LABEL[importance]}
              </ViewToggle>
            ))}
          </div>
        </div>

        {isEmpty && (
          <p className="pt-20 pb-6 text-center text-muted">표현이 없어요.</p>
        )}
        {scriptId ? (
          <ScriptSection scriptId={scriptId} {...sectionsProps} />
        ) : (
          <AllSections {...sectionsProps} />
        )}
      </main>

      <ExpressionPanel>
        <p className="pt-2.5 text-[15px] text-muted">표현을 누르면 여기에 나와요.</p>
      </ExpressionPanel>

      {/* PC에서는 오른쪽 패널(380px) 옆에 뜬다 */}
      {checkedIds && (
        <button
          type="button"
          onClick={() =>
            checkExpressions(checkedIds, { onSuccess: () => setCheckedIds(null) })
          }
          disabled={checkedIds.length === 0 || isChecking}
          className="fixed right-6 bottom-21 h-13.5 rounded-full bg-star px-5.5 font-semibold shadow-lg disabled:opacity-55 lg:right-105 lg:bottom-8"
        >
          ⭐ 별 추가하기
        </button>
      )}
    </div>
  );
};
