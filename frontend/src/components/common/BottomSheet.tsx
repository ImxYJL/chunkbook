import type { ReactNode } from 'react';

type BottomSheetProps = {
  label: string;
  onClose: () => void;
  children: ReactNode;
};

/** 모바일에서 아래에서 올라오는 창. 안에 폼이 있으면 화면 전체를 쓴다. */
export const BottomSheet = ({ label, onClose, children }: BottomSheetProps) => (
  <dialog
    ref={(dialog) => {
      if (!dialog || dialog.open) return;
      dialog.showModal();
      dialog.focus(); // 그냥 두면 첫 버튼에 초점이 가서 열리자마자 테두리가 보인다
    }}
    tabIndex={-1}
    aria-label={label}
    closedby="any" // 바깥을 눌러도 닫힌다
    onCancel={onClose}
    className="mt-auto h-[76dvh] max-h-none w-full max-w-none overscroll-contain rounded-t-[14px] bg-background px-6 pt-2.5 pb-8 text-foreground outline-none backdrop:bg-foreground/38 has-[form]:h-dvh has-[form]:rounded-none has-[form]:py-0"
  >
    {children}
  </dialog>
);
