import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ExpressionFields } from '@/apis/expressionApi';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  useDeleteExpression,
  useUpdateExpression,
} from '@/queries/expressionQueries';
import type { Expression } from '@/types/expression';
import { getFieldErrorMessage } from '@/utils/error';
import { CheckCountField } from './CheckCountField';
import { ExpressionForm } from './ExpressionForm';

const toFormValues = (expression: Expression): ExpressionFields => ({
  type: expression.type,
  phrasalKind: expression.phrasalKind,
  textEn: expression.textEn,
  meaningKo: expression.meaningKo,
  importance: expression.importance,
  sourceEn: expression.sourceEn ?? '',
  sourceKo: expression.sourceKo ?? '',
  examples: expression.examples.map(({ id, en, ko }) => ({ id, en, ko: ko ?? '' })),
});

type EditExpressionProps = {
  expression: Expression;
  /** 저장했거나 취소해서 고치기가 끝났을 때 */
  onDone: () => void;
  onDelete: () => void;
};

export const EditExpression = ({
  expression,
  onDone,
  onDelete,
}: EditExpressionProps) => {
  const [checkCount, setCheckCount] = useState(expression.checkCount);
  const [isAskingDelete, setIsAskingDelete] = useState(false);

  const {
    mutate: updateExpression,
    isPending: isSaving,
    error,
    reset,
  } = useUpdateExpression(expression.id);
  const { mutate: deleteExpression, isPending: isDeleting } = useDeleteExpression();

  const handleDelete = () => {
    setIsAskingDelete(false);
    deleteExpression(expression.id, { onSuccess: onDelete });
  };

  return (
    <>
      <ExpressionForm
        initialValues={toFormValues(expression)}
        onChange={reset}
        onSubmit={(values) =>
          updateExpression({ ...values, checkCount }, { onSuccess: onDone })
        }
        onCancel={onDone}
        disabled={isSaving || isDeleting}
        error={error}
        footer={
          <Button
            variant="text"
            onClick={() => setIsAskingDelete(true)}
            className="flex min-h-16 shrink-0 items-center justify-center gap-2 text-danger"
          >
            <Trash2 className="size-5" />
            표현 삭제
          </Button>
        }
      >
        <CheckCountField
          value={checkCount}
          onChange={(value) => {
            setCheckCount(value);
            reset();
          }}
          errorMessage={getFieldErrorMessage(error, 'checkCount')}
        />
      </ExpressionForm>

      {isAskingDelete && (
        <ConfirmDialog
          message="이 표현을 지울까요?"
          confirmLabel="삭제"
          onConfirm={handleDelete}
          onCancel={() => setIsAskingDelete(false)}
        />
      )}
    </>
  );
};
