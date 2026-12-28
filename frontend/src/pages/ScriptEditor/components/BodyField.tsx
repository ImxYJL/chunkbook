import { type TextareaHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/cn';

type BodyFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  errorMessage?: string;
};

/** 긴 글을 쓰는 칸. 남는 높이를 다 쓴다. 모바일에서는 탭이 이름을 대신하므로 이름을 숨긴다. */
export const BodyField = ({
  label,
  errorMessage,
  className,
  ...props
}: BodyFieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={cn('flex flex-1 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm text-muted max-lg:sr-only">
        {label}
      </label>
      {errorMessage && (
        <p id={errorId} role="alert" className="text-[13px] text-danger">
          {errorMessage}
        </p>
      )}
      <textarea
        id={id}
        aria-invalid={!!errorMessage}
        aria-describedby={errorMessage && errorId}
        className="flex-1 resize-none bg-field px-6 py-4 leading-[1.7] max-lg:-mx-6 lg:rounded-field lg:px-5"
        {...props}
      />
    </div>
  );
};
