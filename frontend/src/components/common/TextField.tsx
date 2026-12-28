import { type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/cn';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  errorMessage?: string;
};

export const TextField = ({
  label,
  hint,
  errorMessage,
  className,
  ...props
}: TextFieldProps) => {
  const id = useId();
  const descriptionId = `${id}-description`;
  const description = errorMessage ?? hint;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!errorMessage}
        aria-describedby={description && descriptionId}
        className={cn('h-13 rounded-field bg-field px-4 text-[17px]', className)}
        {...props}
      />
      {description && (
        <p
          id={descriptionId}
          role={errorMessage && 'alert'}
          className={cn('text-[13px] text-muted', errorMessage && 'text-danger')}
        >
          {description}
        </p>
      )}
    </div>
  );
};
