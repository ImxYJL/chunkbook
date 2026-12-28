import { X } from 'lucide-react';
import { Button } from '@/components/common/Button';

type SentenceFieldProps = {
  en: string;
  ko: string;
  onChange: (sentence: { en: string; ko: string }) => void;
  errorMessage?: string;
  /** 없으면 지울 수 없는 출처 문장이다. */
  onRemove?: () => void;
};

/** 예문 하나를 고치는 칸. 쓴 만큼 길어진다. */
export const SentenceField = ({
  en,
  ko,
  onChange,
  errorMessage,
  onRemove,
}: SentenceFieldProps) => (
  <li className="flex items-center gap-1 border-t border-border py-3">
    <div className="-mx-2 flex min-w-0 flex-1 flex-col">
      <textarea
        aria-label="영어 문장"
        aria-invalid={!!errorMessage}
        placeholder="영어 문장"
        value={en}
        onChange={(event) => onChange({ en: event.target.value, ko })}
        className="field-sizing-content resize-none rounded-field px-2 py-1 text-[17px] focus:bg-field"
      />
      {errorMessage && (
        <p role="alert" className="px-2 text-[13px] text-danger">
          {errorMessage}
        </p>
      )}
      <textarea
        aria-label="해석"
        placeholder="해석"
        value={ko}
        onChange={(event) => onChange({ en, ko: event.target.value })}
        className="field-sizing-content resize-none rounded-field px-2 py-1 text-base text-muted focus:bg-field"
      />
      {!onRemove && (
        <p className="px-2 text-[13px] text-muted">출처 문장이라 지울 수 없어요.</p>
      )}
    </div>
    {onRemove && (
      <Button
        variant="icon"
        aria-label="예문 빼기"
        onClick={onRemove}
        className="-mr-[11px] shrink-0"
      >
        <X className="size-5" />
      </Button>
    )}
  </li>
);
