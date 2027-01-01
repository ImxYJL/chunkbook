import { type SubmitEvent, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormError } from '@/components/common/FormError';
import { getFieldErrorMessage } from '@/utils/error';

type MemoFormProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  /** 새로 쓰는 메모면 없다. */
  onDelete?: () => void;
  /** 저장하거나 지우는 중이면 폼을 막는다. */
  disabled: boolean;
  error: unknown;
};

/** 메모를 쓰는 폼. 메모가 보일 자리에 바로 열린다. */
export const MemoForm = ({
  value,
  onChange,
  onSubmit,
  onCancel,
  onDelete,
  disabled,
  error,
}: MemoFormProps) => {
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isAskingDelete, setIsAskingDelete] = useState(false);
  // 아주 긴 문장에 달면 문장이 길다고 답이 온다. 문장을 적는 칸은 없으니 여기에 같이 보여 준다.
  const errorMessage =
    getFieldErrorMessage(error, 'contentMd') ??
    getFieldErrorMessage(error, 'sentenceEn');

  useEffect(() => {
    const textarea = textareaRef.current!;
    textarea.focus();
    // 고칠 때는 쓰던 글 뒤에 이어서 쓰게 한다. 그냥 두면 커서가 맨 앞에 있다.
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    // 화면 맨 아래에서 열려도 저장 버튼까지 보이게 한다
    formRef.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="scroll-mb-18 pt-2 lg:scroll-mb-4"
    >
      <fieldset disabled={disabled} className="contents">
        <textarea
          ref={textareaRef}
          aria-label="메모"
          aria-invalid={!!errorMessage}
          placeholder="- 로 나누고 **볼드**로 강조할 수 있어요."
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field-sizing-content min-h-24 w-full resize-none rounded-field bg-field px-3.5 py-2.5 leading-[1.7]"
        />
        {errorMessage && (
          <p role="alert" className="text-[13px] text-danger">
            {errorMessage}
          </p>
        )}
        <FormError error={error} />
        <div className="flex justify-between">
          <Button variant="text" onClick={onCancel}>
            취소
          </Button>
          {onDelete && (
            <Button
              variant="text"
              onClick={() => setIsAskingDelete(true)}
              className="text-danger"
            >
              삭제
            </Button>
          )}
          <Button type="submit" variant="text" className="font-bold text-foreground">
            저장
          </Button>
        </div>
      </fieldset>

      {onDelete && isAskingDelete && (
        <ConfirmDialog
          message="이 메모를 지울까요?"
          confirmLabel="삭제"
          onConfirm={() => {
            setIsAskingDelete(false);
            onDelete();
          }}
          onCancel={() => setIsAskingDelete(false)}
        />
      )}
    </form>
  );
};
