import { Trash2, X } from 'lucide-react';
import { type SubmitEvent, useState } from 'react';
import { useNavigate } from 'react-router';
import type { SaveScriptReq } from '@/apis/scriptApi';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormError } from '@/components/common/FormError';
import { TextField } from '@/components/common/TextField';
import { TextTabs } from '@/components/common/TextTabs';
import { PAGE_PATH } from '@/constants/paths';
import { useGoBack } from '@/hooks/useGoBack';
import { useDeleteScript, useSaveScript } from '@/queries/scriptQueries';
import type { Script } from '@/types/script';
import { getFieldErrorMessage } from '@/utils/error';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import { BodyField } from './BodyField';

const BODY_TABS = [
  { value: 'bodyMd', label: '영어 본문' },
  { value: 'translationKo', label: '한국어 해석' },
] as const;

/** 태그는 한 칸에 쉼표로 나눠 적는다. */
type ScriptFormValues = Record<keyof SaveScriptReq, string>;

const toFormValues = (script?: Script): ScriptFormValues => ({
  title: script?.title ?? '',
  emoji: script?.emoji ?? '',
  tags: script?.tags.map(({ name }) => name).join(', ') ?? '',
  bodyMd: script?.bodyMd ?? '',
  translationKo: script?.translationKo ?? '',
});

type ScriptFormProps = {
  /** 고칠 지문. 없으면 새로 만든다. */
  script?: Script;
};

export const ScriptForm = ({ script }: ScriptFormProps) => {
  const [initialValues] = useState(() => toFormValues(script));
  const [values, setValues] = useState(initialValues);
  const [bodyTab, setBodyTab] =
    useState<(typeof BODY_TABS)[number]['value']>('bodyMd');
  const [isAskingDelete, setIsAskingDelete] = useState(false);

  const {
    mutate: saveScript,
    isPending: isSaving,
    isSuccess: isSaved,
    error,
    reset: resetError,
  } = useSaveScript(script?.id);
  const { mutate: deleteScript, isPending: isDeleting } = useDeleteScript();

  const navigate = useNavigate();
  const goBack = useGoBack(
    script ? PAGE_PATH.script.detail(script.id) : PAGE_PATH.script.list,
  );
  const hasChanges = JSON.stringify(values) !== JSON.stringify(initialValues);
  const { blocker, allowLeave } = useLeaveGuard(hasChanges);

  const handleChange = (field: keyof ScriptFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    resetError();
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();

    const req = { ...values, tags: values.tags.split(',') };

    saveScript(req, {
      onSuccess: ({ id }) => {
        allowLeave();
        if (script) goBack();
        else navigate(PAGE_PATH.script.detail(id), { replace: true });
      },
      onError: (saveError) => {
        // 모바일에서는 본문과 해석 중 하나만 보인다. 틀린 쪽을 보여 준다.
        const wrongTab = BODY_TABS.find(({ value }) =>
          getFieldErrorMessage(saveError, value),
        );
        if (wrongTab) setBodyTab(wrongTab.value);
      },
    });
  };

  const handleDelete = (id: number) => {
    setIsAskingDelete(false);
    deleteScript(id, {
      onSuccess: () => {
        allowLeave();
        navigate(PAGE_PATH.script.list, { replace: true });
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex min-h-dvh flex-col px-6 lg:px-12 lg:pt-7"
    >
      {/* 저장하는 동안 더 쓴 글은 저장되지 않으니 막는다.
          저장이 끝나도 화면이 바뀌기 전에 또 누르면 두 개가 생기니 풀지 않는다. */}
      <fieldset disabled={isSaving || isSaved || isDeleting} className="contents">
        <header className="-mx-[11px] flex h-14 items-center justify-between">
          <Button variant="icon" aria-label="취소" onClick={goBack}>
            <X className="size-[22px]" />
          </Button>
          <Button
            type="submit"
            variant="text"
            className="px-[11px] font-bold text-foreground lg:text-base"
          >
            저장
          </Button>
        </header>

        <main className="flex flex-1 flex-col gap-3.5 pt-1 lg:gap-4.5">
          <FormError error={error} />
          <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-2.5 gap-y-3.5 lg:grid-cols-[64px_minmax(0,2fr)_minmax(0,1fr)] lg:gap-x-3">
            <TextField
              label="이모지"
              value={values.emoji}
              onChange={(event) => handleChange('emoji', event.target.value)}
              errorMessage={getFieldErrorMessage(error, 'emoji')}
              className="h-11.5 px-0 text-center"
            />
            <TextField
              label="제목"
              value={values.title}
              onChange={(event) => handleChange('title', event.target.value)}
              errorMessage={getFieldErrorMessage(error, 'title')}
              className="h-11.5 px-3.5"
            />
            <div className="max-lg:col-span-2">
              <TextField
                label="주제 태그"
                placeholder="피아노, 취미"
                value={values.tags}
                onChange={(event) => handleChange('tags', event.target.value)}
                errorMessage={getFieldErrorMessage(error, 'tags')}
                className="h-11.5 px-3.5"
              />
            </div>
          </div>

          <TextTabs
            options={BODY_TABS}
            value={bodyTab}
            onChange={setBodyTab}
            className="lg:hidden"
          />
          <div className="flex flex-1 gap-5 max-lg:-mt-3.5">
            <BodyField
              label="영어 본문"
              value={values.bodyMd}
              onChange={(event) => handleChange('bodyMd', event.target.value)}
              errorMessage={getFieldErrorMessage(error, 'bodyMd')}
              className={bodyTab === 'bodyMd' ? undefined : 'max-lg:hidden'}
            />
            <BodyField
              label="한국어 해석"
              value={values.translationKo}
              onChange={(event) => handleChange('translationKo', event.target.value)}
              errorMessage={getFieldErrorMessage(error, 'translationKo')}
              className={bodyTab === 'translationKo' ? undefined : 'max-lg:hidden'}
            />
          </div>
        </main>

        {script && (
          <Button
            variant="text"
            onClick={() => setIsAskingDelete(true)}
            className="flex min-h-16 items-center justify-center gap-2 text-danger lg:self-center lg:px-6"
          >
            <Trash2 className="size-5" />
            지문 삭제
          </Button>
        )}
      </fieldset>

      {script && isAskingDelete && (
        <ConfirmDialog
          message="이 지문을 지울까요? 저장한 표현은 단어장에 남아요."
          confirmLabel="삭제"
          onConfirm={() => handleDelete(script.id)}
          onCancel={() => setIsAskingDelete(false)}
        />
      )}
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          message="저장하지 않고 나갈까요?"
          confirmLabel="나가기"
          onConfirm={blocker.proceed}
          onCancel={blocker.reset}
        />
      )}
    </form>
  );
};
