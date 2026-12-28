import { Button } from './Button';

type ConfirmDialogProps = {
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** 되돌릴 수 없는 일을 하기 전에 한 번 묻는 창. 필요할 때만 렌더링하면 바로 열린다. */
export const ConfirmDialog = ({
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => (
  <dialog
    ref={(dialog) => {
      if (dialog && !dialog.open) dialog.showModal();
    }}
    closedby="any" // 바깥을 눌러도 닫힌다
    onCancel={(event) => {
      event.stopPropagation(); // 다른 <dialog> 안에서 열렸을 때 그 창까지 닫히지 않게
      onCancel();
    }}
    className="m-auto w-80 max-w-[calc(100%-48px)] rounded-field bg-field p-6 pb-3 text-foreground shadow-lg backdrop:bg-foreground/30"
  >
    <p>{message}</p>
    <div className="mt-4 -mr-3 flex justify-end">
      <Button variant="text" onClick={onCancel} className="px-3">
        취소
      </Button>
      <Button
        variant="text"
        onClick={onConfirm}
        className="px-3 font-semibold text-danger"
      >
        {confirmLabel}
      </Button>
    </div>
  </dialog>
);
