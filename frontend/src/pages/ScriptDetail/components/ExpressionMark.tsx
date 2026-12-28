import { useExpressionPanel } from '@/hooks/useExpressionPanel';
import { cn } from '@/lib/cn';

type ExpressionMarkProps = {
  id: number;
  className?: string;
  children: string;
};

/**
 * 본문에 있는 저장한 표현. 누르면 상세가 열린다.
 *
 * 링크로 만들면 그 위에서는 글자를 끌어 고를 수 없고, 휴대폰에서 길게 누르면 링크 메뉴가 뜬다.
 * tabIndex만 붙여도 크롬에서는 첫 글자부터 끌 수 없다. 본문에서는 글자를 고르는 일이 먼저라서
 * 평범한 <span>으로 두고, 키보드로는 "이 지문의 표현" 목록에서 열게 한다.
 */
export const ExpressionMark = ({ id, className, children }: ExpressionMarkProps) => {
  const { expressionId, openExpression } = useExpressionPanel();

  const handleClick = () => {
    // 글자를 고르려고 끈 것이면 열지 않는다
    if (window.getSelection()?.isCollapsed) openExpression(id);
  };

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <span
      aria-current={id === expressionId || undefined}
      onClick={handleClick}
      className={cn(
        className,
        'cursor-pointer rounded-[3px] font-extrabold aria-[current=true]:shadow-[0_2px_0_var(--color-foreground)]',
      )}
    >
      {children}
    </span>
  );
};
