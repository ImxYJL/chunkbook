import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { CheckMarks } from './CheckMarks';

type CheckCountFieldProps = {
  value: number;
  onChange: (value: number) => void;
  errorMessage?: string;
};

/** 별 개수를 하나씩 고치는 칸. */
export const CheckCountField = ({
  value,
  onChange,
  errorMessage,
}: CheckCountFieldProps) => (
  <div>
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted">모르겠다</span>
      <div className="-mr-[11px] flex items-center gap-1.5">
        <Button
          variant="icon"
          aria-label="하나 빼기"
          onClick={() => onChange(value - 1)}
          disabled={value === 0}
        >
          <Minus className="size-5" />
        </Button>
        <span className="min-w-21 text-center" aria-live="polite">
          {value > 0 ? <CheckMarks count={value} /> : '0'}
        </span>
        <Button
          variant="icon"
          aria-label="하나 더하기"
          onClick={() => onChange(value + 1)}
        >
          <Plus className="size-5" />
        </Button>
      </div>
    </div>
    {errorMessage && (
      <p role="alert" className="text-[13px] text-danger">
        {errorMessage}
      </p>
    )}
  </div>
);
