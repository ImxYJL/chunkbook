import { Plus, X } from 'lucide-react';
import {
  type ReactNode,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { ExpressionFields } from '@/apis/expressionApi';
import { Button } from '@/components/common/Button';
import { FormError } from '@/components/common/FormError';
import { RadioGroup } from '@/components/common/RadioGroup';
import { TextField } from '@/components/common/TextField';
import {
  EXPRESSION_TYPE_LABEL,
  IMPORTANCE_LABEL,
  PHRASAL_KIND_LABEL,
} from '@/constants/expression';
import type { ExpressionType } from '@/types/expression';
import { getFieldErrorMessage } from '@/utils/error';
import { SentenceField } from './SentenceField';

const EMPTY_EXAMPLE = { id: null, en: '', ko: '' };

type ExpressionFormProps = {
  initialValues: ExpressionFields;
  /** 무엇이든 고칠 때마다 부른다. 에러 문구를 지우는 데 쓴다. */
  onChange: () => void;
  onSubmit: (values: ExpressionFields) => void;
  onCancel: () => void;
  /** 저장하거나 지우는 중이면 폼을 막는다. */
  disabled: boolean;
  error: unknown;
  /** 고칠 때만 있는 칸(별 개수) */
  children?: ReactNode;
  /** 맨 아래에 놓을 버튼(삭제) */
  footer?: ReactNode;
};

/** 표현을 새로 저장할 때와 고칠 때 같이 쓰는 폼. */
export const ExpressionForm = ({
  initialValues,
  onChange,
  onSubmit,
  onCancel,
  disabled,
  error,
  children,
  footer,
}: ExpressionFormProps) => {
  const [values, setValues] = useState(initialValues);
  const formRef = useRef<HTMLFormElement>(null);

  // 비어 있는 첫 칸부터 쓰게 한다. 지문에서 골랐으면 영어는 채워져 있어서 뜻이다.
  // 모바일의 창은 열리면서 첫 버튼에 초점을 둔다. 그 뒤에 옮기려고 autoFocus 대신 effect를 쓴다.
  useEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>('input[value=""]')?.focus();
  }, []);

  const handleChange = (changed: Partial<ExpressionFields>) => {
    setValues((prev) => ({ ...prev, ...changed }));
    onChange();
  };

  const handleTypeChange = (type: ExpressionType) =>
    handleChange({
      type,
      phrasalKind: type === 'PHRASAL_VERB' ? values.phrasalKind : null,
    });

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    onSubmit(values);
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="flex min-h-full flex-col"
    >
      <fieldset disabled={disabled} className="contents">
        <header className="-mx-[11px] flex h-14 shrink-0 items-center justify-between lg:h-11">
          <Button variant="icon" aria-label="취소" onClick={onCancel}>
            <X className="size-[22px]" />
          </Button>
          <Button
            type="submit"
            variant="text"
            className="px-[11px] font-bold text-foreground"
          >
            저장
          </Button>
        </header>

        <div className="flex flex-1 flex-col gap-3.5 pt-1 pb-6 lg:pt-3">
          <FormError error={error} />
          <TextField
            label="영어"
            value={values.textEn}
            onChange={(event) => handleChange({ textEn: event.target.value })}
            errorMessage={getFieldErrorMessage(error, 'textEn')}
            className="h-11.5 px-3.5"
          />
          <TextField
            label="뜻"
            value={values.meaningKo}
            onChange={(event) => handleChange({ meaningKo: event.target.value })}
            errorMessage={getFieldErrorMessage(error, 'meaningKo')}
            className="h-11.5 px-3.5"
          />
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">종류</span>
            <RadioGroup
              label="종류"
              options={EXPRESSION_TYPE_LABEL}
              value={values.type}
              onChange={handleTypeChange}
            />
          </div>
          {values.type === 'PHRASAL_VERB' && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">구동사 종류</span>
              <RadioGroup
                label="구동사 종류"
                options={{ '': '선택 안 함', ...PHRASAL_KIND_LABEL }}
                value={values.phrasalKind ?? ''}
                onChange={(kind) => handleChange({ phrasalKind: kind || null })}
              />
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">중요도</span>
            <RadioGroup
              label="중요도"
              options={IMPORTANCE_LABEL}
              value={`${values.importance}`}
              onChange={(value) => handleChange({ importance: Number(value) })}
            />
          </div>
          {children}

          <section>
            <h3 className="mt-2 mb-3 text-[17px] font-bold">예문</h3>
            <ul>
              {initialValues.sourceEn && (
                <SentenceField
                  en={values.sourceEn}
                  ko={values.sourceKo}
                  onChange={({ en, ko }) =>
                    handleChange({ sourceEn: en, sourceKo: ko })
                  }
                  errorMessage={
                    getFieldErrorMessage(error, 'sourceEn') ??
                    getFieldErrorMessage(error, 'sourceKo')
                  }
                />
              )}
              {values.examples.map((example, index) => (
                <SentenceField
                  key={index}
                  en={example.en}
                  ko={example.ko}
                  onChange={(sentence) =>
                    handleChange({
                      examples: values.examples.with(index, {
                        ...example,
                        ...sentence,
                      }),
                    })
                  }
                  errorMessage={
                    getFieldErrorMessage(error, `examples[${index}].en`) ??
                    getFieldErrorMessage(error, `examples[${index}].ko`)
                  }
                  onRemove={() =>
                    handleChange({
                      examples: values.examples.toSpliced(index, 1),
                    })
                  }
                />
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                handleChange({ examples: [...values.examples, EMPTY_EXAMPLE] })
              }
              className="flex min-h-12 w-full items-center gap-2 border-t border-border text-[15px]"
            >
              <Plus className="size-5" />
              예문 추가
            </button>
            {getFieldErrorMessage(error, 'examples') && (
              <p role="alert" className="text-[13px] text-danger">
                {getFieldErrorMessage(error, 'examples')}
              </p>
            )}
            <p className="text-sm text-muted">
              **로 감싼 부분은 카드에서 볼드로 보여요.
            </p>
          </section>
        </div>
        {footer}
      </fieldset>
    </form>
  );
};
