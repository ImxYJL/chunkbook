import { ChevronLeft } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { LeaveDialog } from '@/components/common/LeaveDialog';
import { PAGE_PATH } from '@/constants/paths';
import { useGoBack } from '@/hooks/useGoBack';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useLeaveGuard } from '@/hooks/useLeaveGuard';
import { useBulkCreateExpressions } from '@/queries/expressionQueries';
import { useToastStore } from '@/store/useToastStore';
import type { Script } from '@/types/script';
import { getErrorMessage, getFieldErrorMessage, getItemErrors } from '@/utils/error';
import { findExpressions, type FoundExpression } from '@/utils/findExpressions';
import { FoundExpressionRow } from './FoundExpressionRow';

type FoundExpressionFormProps = {
  script: Script;
};

export const FoundExpressionForm = ({ script }: FoundExpressionFormProps) => {
  // 적는 도중에 지문을 다시 받아도 목록이 바뀌지 않게 처음에 찾은 것을 계속 쓴다
  const [initialRows] = useState(() => findExpressions(script));
  const [rows, setRows] = useState(initialRows);
  const listRef = useRef<HTMLUListElement>(null);
  const isDesktop = useIsDesktop();

  const {
    mutate: createExpressions,
    isPending: isSaving,
    isSuccess: isSaved,
    error,
    reset: resetError,
  } = useBulkCreateExpressions();
  const showToast = useToastStore((state) => state.showToast);

  const goBack = useGoBack(PAGE_PATH.script.detail(script.id));
  const hasChanges = JSON.stringify(rows) !== JSON.stringify(initialRows);
  const { blocker, allowLeave } = useLeaveGuard(hasChanges);

  // 출처 문장이 여러 개면 문장마다 하나씩 보낸다. 영어가 같아서 서버가 한 표현으로 합친다.
  const filledRows = rows.filter(({ meaningKo }) => meaningKo.trim() !== '');
  const items = filledRows.flatMap((row) =>
    row.sources.map((source) => ({ row, source })),
  );
  const rowErrors = new Map(
    getItemErrors(error, 'expressions').map(({ index, message }) => [
      items[index].row,
      message,
    ]),
  );

  // 열리면 비어 있는 첫 뜻부터 쓰게 한다. 모바일에서는 키보드가 목록을 가려서 누를 때까지 둔다.
  useEffect(() => {
    if (!isDesktop) return;
    listRef.current?.querySelector<HTMLInputElement>('input[value=""]')?.focus();
  }, [isDesktop]);

  // 틀린 줄이 화면 밖에 있을 수 있다
  useEffect(() => {
    listRef.current
      ?.querySelector('[role="alert"]')
      ?.scrollIntoView({ block: 'center' });
  }, [error]);

  const handleChange = (index: number, changed: Partial<FoundExpression>) => {
    setRows((prev) => prev.with(index, { ...prev[index], ...changed }));
    resetError();
  };

  const handleSave = () =>
    createExpressions(
      items.map(({ row, source }) => ({
        type: row.type,
        phrasalKind: null,
        textEn: row.textEn,
        meaningKo: row.meaningKo,
        importance: row.importance,
        scriptId: script.id,
        sourceEn: source.en,
        sourceKo: source.ko,
        examples: [],
      })),
      {
        onSuccess: (saved) => {
          const mergedCount = items.filter(
            ({ row, source }, index) =>
              source === row.sources[0] && saved.items[index].merged,
          ).length;
          const newCount = filledRows.length - mergedCount;
          showToast(
            [
              newCount > 0 && `표현 ${newCount}개를 저장했어요.`,
              mergedCount > 0 &&
                `${mergedCount}개는 이미 저장한 표현이라 문장을 더했어요.`,
            ]
              .filter(Boolean)
              .join(' '),
          );
          allowLeave();
          goBack();
        },
        // 어느 줄이 틀렸는지 알면 그 줄에도 보여 준다
        onError: (saveError) =>
          showToast(
            getFieldErrorMessage(saveError, 'expressions') ??
              getErrorMessage(saveError),
          ),
      },
    );

  return (
    <main className="mx-auto max-w-[960px] px-6 pb-16 lg:px-10 lg:pt-7">
      <fieldset disabled={isSaving || isSaved} className="contents">
        <header className="sticky top-0 z-1 -mx-[11px] flex h-14 items-center justify-between bg-background">
          <Button variant="icon" aria-label="뒤로" onClick={goBack}>
            <ChevronLeft className="size-[22px]" />
          </Button>
          <Button
            variant="text"
            onClick={handleSave}
            disabled={filledRows.length === 0}
            className="px-[11px] font-bold text-foreground lg:text-base"
          >
            {filledRows.length > 0 ? `${filledRows.length}개 저장` : '저장'}
          </Button>
        </header>

        <h1 className="mt-2 text-[25px] font-bold tracking-[-0.03em]">
          {rows.length > 0
            ? `본문에서 찾은 표현 ${rows.length}개`
            : '저장하지 않은 표현이 없어요'}
        </h1>
        {rows.length > 0 && (
          <p className="mt-2 text-[15px] text-muted">
            뜻을 적은 것만 저장하고, 나머지는 지문에서 언제든 이어서 적을 수 있어요.
            영어도 누르면 고칠 수 있어요.
          </p>
        )}
        {/* Shift+Tab으로 올라갈 때 칸이 위에 붙은 저장 줄 밑에 가려지지 않게 한다 */}
        <ul ref={listRef} className="mt-5 **:scroll-mt-16">
          {rows.map((row, index) => (
            <FoundExpressionRow
              key={index}
              row={row}
              onChange={(changed) => handleChange(index, changed)}
              errorMessage={rowErrors.get(row)}
            />
          ))}
        </ul>
      </fieldset>
      <LeaveDialog blocker={blocker} />
    </main>
  );
};
