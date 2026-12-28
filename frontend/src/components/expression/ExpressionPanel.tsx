import type { ReactNode } from 'react';
import { BottomSheet } from '@/components/common/BottomSheet';
import { useExpressionPanel } from '@/hooks/useExpressionPanel';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { ExpressionView } from './ExpressionView';
import { NewExpression } from './NewExpression';

type ExpressionPanelProps = {
  /** PC에서 아무 표현도 열지 않았을 때 오른쪽 칸에 보여 줄 것 */
  children?: ReactNode;
};

/** 표현을 보고, 저장하고, 고치는 자리. PC에서는 오른쪽 칸이고, 모바일에서는 아래에서 올라오는 창이다. */
export const ExpressionPanel = ({ children }: ExpressionPanelProps) => {
  const isDesktop = useIsDesktop();
  const { expressionId, draft, closePanel } = useExpressionPanel();

  // key가 바뀌면 새로 그린다. 앞의 표현을 고치던 내용이 다음 표현에 남지 않는다.
  const content = draft ? (
    <NewExpression key={draft.sourceEn} draft={draft} onClose={closePanel} />
  ) : (
    expressionId && (
      <ExpressionView key={expressionId} id={expressionId} onClose={closePanel} />
    )
  );

  if (isDesktop) {
    return (
      <aside className="sticky top-0 h-dvh w-95 shrink-0 overflow-y-auto border-l border-border px-8 py-7">
        {content || children}
      </aside>
    );
  }
  return (
    content && (
      <BottomSheet label="표현" onClose={closePanel}>
        {content}
      </BottomSheet>
    )
  );
};
