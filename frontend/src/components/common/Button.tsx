import type { ButtonHTMLAttributes } from 'react';
import { type ButtonVariant, getButtonStyles } from './buttonStyles';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export const Button = ({
  type = 'button',
  variant = 'primary',
  className,
  ...props
}: ButtonProps) => (
  <button type={type} className={getButtonStyles(variant, className)} {...props} />
);
