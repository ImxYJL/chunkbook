import { cn } from '@/lib/cn';

type TextTabsProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** 글자만 있는 탭. 고른 것은 굵게 보인다. */
export const TextTabs = <T extends string>({
  options,
  value,
  onChange,
  className,
}: TextTabsProps<T>) => (
  <div className={cn('flex gap-5 text-sm lg:text-[15px]', className)}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className="min-h-11 text-muted aria-pressed:font-bold aria-pressed:text-foreground"
      >
        {option.label}
      </button>
    ))}
  </div>
);
