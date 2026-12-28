import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const BUTTON_VARIANT = {
  primary: 'min-h-14 rounded-full bg-primary px-6 text-[17px] font-semibold',
  text: 'min-h-11 text-[15px] text-muted',
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BUTTON_VARIANT;
};

export const Button = ({
  type = 'button',
  variant = 'primary',
  className,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={cn('disabled:opacity-60', BUTTON_VARIANT[variant], className)}
    {...props}
  />
);
