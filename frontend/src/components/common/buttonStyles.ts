import { cn } from '@/lib/cn';

const BUTTON_VARIANT = {
  primary:
    'inline-flex min-h-14 items-center justify-center rounded-full bg-primary px-6 text-[17px] font-semibold',
  text: 'min-h-11 text-[15px] text-muted',
  icon: 'flex size-11 items-center justify-center rounded-lg text-muted hover:bg-hover',
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANT;

/** 버튼처럼 보이는 링크에도 쓴다: <Link className={getButtonStyles('icon')} /> */
export const getButtonStyles = (variant: ButtonVariant, className?: string) =>
  cn('disabled:opacity-60', BUTTON_VARIANT[variant], className);
