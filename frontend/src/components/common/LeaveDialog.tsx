import type { Blocker } from 'react-router';
import { ConfirmDialog } from './ConfirmDialog';

type LeaveDialogProps = {
  blocker: Blocker;
};

/** 저장하지 않고 화면을 떠나려고 할 때 묻는 창. useLeaveGuard가 준 blocker를 넣는다. */
export const LeaveDialog = ({ blocker }: LeaveDialogProps) =>
  blocker.state === 'blocked' && (
    <ConfirmDialog
      message="저장하지 않고 나갈까요?"
      confirmLabel="나가기"
      onConfirm={blocker.proceed}
      onCancel={blocker.reset}
    />
  );
