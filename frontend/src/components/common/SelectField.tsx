import { ChevronDown } from 'lucide-react';
import { type SelectHTMLAttributes, useId } from 'react';

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
};

/** 고르는 칸. 고를 것은 <option>으로 넣는다. */
export const SelectField = ({ label, children, ...props }: SelectFieldProps) => {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="h-11.5 w-full appearance-none rounded-field bg-field pr-9 pl-3.5 text-[17px]"
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
};
