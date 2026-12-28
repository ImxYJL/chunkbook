import { useState } from 'react';
import { useExpression } from '@/queries/expressionQueries';
import { EditExpression } from './EditExpression';
import { ExpressionDetail } from './ExpressionDetail';

type ExpressionViewProps = {
  id: number;
  onClose: () => void;
};

/** 표현 상세. 연필을 누르면 같은 자리가 고치는 폼으로 바뀐다. */
export const ExpressionView = ({ id, onClose }: ExpressionViewProps) => {
  const { data: expression, refetch } = useExpression(id);
  const [isEditing, setIsEditing] = useState(false);

  // 새로 받은 뒤에 고치기 시작한다. 다른 기기에서 더한 예문을 모르고 저장하면 그 예문이 지워진다.
  const handleEdit = async () => {
    const { isSuccess } = await refetch();
    if (isSuccess) setIsEditing(true);
  };

  if (expression && isEditing) {
    return (
      <EditExpression
        expression={expression}
        onDone={() => setIsEditing(false)}
        onDelete={onClose}
      />
    );
  }
  return (
    <ExpressionDetail
      expression={expression}
      onEdit={handleEdit}
      onClose={onClose}
    />
  );
};
