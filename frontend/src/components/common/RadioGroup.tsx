import { type KeyboardEventHandler, useId } from 'react';
import { cn } from '@/lib/cn';

type RadioGroupProps<T extends string> = {
  /** 무엇을 고르는지. 화면에는 보이지 않고 화면 낭독기가 읽는다. */
  label: string;
  /** 값과 보여 줄 글자. 적은 순서대로 나온다. */
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  className?: string;
};

/** 고를 것을 모두 펼쳐 놓고 하나만 고른다. 버튼은 작아 보여도 누를 수 있는 자리는 44px이다. */
export const RadioGroup = <T extends string>({
  label,
  options,
  value,
  onChange,
  onKeyDown,
  className,
}: RadioGroupProps<T>) => {
  const name = useId();

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('flex gap-1', className)}
    >
      {(Object.entries(options) as [T, string][]).map(([option, optionLabel]) => (
        <label key={option} className="group relative flex min-h-11 items-center">
          <input
            type="radio"
            name={name}
            checked={option === value}
            onChange={() => onChange(option)}
            onKeyDown={onKeyDown}
            // 눌러도 쓰던 칸에 초점을 남겨 둔다. 그러지 않으면 휴대폰에서 누를 때마다 키보드가 닫힌다.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute size-full cursor-pointer touch-manipulation opacity-0"
          />
          <span className="flex h-9 items-center rounded-field px-3 text-[15px] text-muted group-has-checked:bg-pressed group-has-checked:font-semibold group-has-checked:text-foreground group-has-focus-visible:outline-2 group-has-focus-visible:outline-focus">
            {optionLabel}
          </span>
        </label>
      ))}
    </div>
  );
};
