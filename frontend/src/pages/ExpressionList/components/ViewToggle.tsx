import type { ReactNode } from 'react';

type ViewToggleProps = {
  isOn: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** 눌린 상태가 보이는 작은 버튼. 버튼은 작아 보여도 누를 수 있는 자리는 44px이다. */
export const ViewToggle = ({ isOn, onClick, children }: ViewToggleProps) => (
  <button
    type="button"
    aria-pressed={isOn}
    onClick={onClick}
    className="group flex min-h-11 items-center"
  >
    <span className="flex h-8 items-center rounded-field px-[11px] text-[13px] whitespace-nowrap text-muted inset-ring inset-ring-outline group-aria-pressed:bg-pressed group-aria-pressed:font-semibold group-aria-pressed:text-foreground group-aria-pressed:inset-ring-pressed">
      {children}
    </span>
  </button>
);
