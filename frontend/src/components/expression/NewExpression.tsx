import type { CreateExpressionReq } from '@/apis/expressionApi';
import { useCreateExpression } from '@/queries/expressionQueries';
import { useToastStore } from '@/store/useToastStore';
import { ExpressionForm } from './ExpressionForm';

type NewExpressionProps = {
  /** 지문에서 골랐으면 영어와 출처 문장이 채워져 있다. */
  draft: CreateExpressionReq;
  onClose: () => void;
};

export const NewExpression = ({ draft, onClose }: NewExpressionProps) => {
  const showToast = useToastStore((state) => state.showToast);
  const {
    mutate: createExpression,
    isPending,
    isSuccess,
    error,
    reset,
  } = useCreateExpression();

  return (
    <ExpressionForm
      initialValues={draft}
      onChange={reset}
      onSubmit={(values) =>
        createExpression(
          { ...values, scriptId: draft.scriptId },
          {
            onSuccess: ({ merged }) => {
              showToast(
                merged
                  ? '이미 저장한 표현이라 문장만 더했어요.'
                  : '표현을 저장했어요.',
              );
              onClose();
            },
          },
        )
      }
      onCancel={onClose}
      disabled={isPending || isSuccess}
      error={error}
    />
  );
};
