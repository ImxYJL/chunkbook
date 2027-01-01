import { useState } from 'react';
import { useDeleteMemo, useSaveMemo } from '@/queries/memoQueries';
import { useToastStore } from '@/store/useToastStore';
import type { MemoDraft } from '@/types/memo';
import type { Script } from '@/types/script';

/**
 * 지문에서 지금 쓰고 있는 메모. 새로 달 때와 고칠 때 모두 쓰고, 한 번에 하나만 쓴다.
 *
 * 쓰던 글은 폼이 아니라 여기에 둔다. 한국어 탭으로 바꾸면 폼이 화면에서 사라지는데,
 * 영어 탭으로 돌아왔을 때 글이 그대로 있어야 한다.
 */
export const useDraftMemo = (script: Script) => {
  const [draft, setDraft] = useState<MemoDraft | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  const {
    mutate: saveMemo,
    isPending: isSaving,
    error,
    reset: resetError,
  } = useSaveMemo(script.id);
  const { mutate: deleteMemo, isPending: isDeleting } = useDeleteMemo(script.id);

  const savedMemo = script.memos.find(({ id }) => id === draft?.id);
  const hasChanges =
    draft !== null && draft.contentMd !== (savedMemo?.contentMd ?? '');

  const openDraft = (memo: MemoDraft) => {
    // 쓰던 글을 말없이 버리지 않는다
    if (hasChanges) showToast('쓰던 메모를 먼저 저장해 주세요.');
    else setDraft(memo);
  };

  const closeDraft = () => {
    setDraft(null);
    resetError();
  };

  const changeDraft = (contentMd: string) => {
    setDraft((prev) => prev && { ...prev, contentMd });
    resetError();
  };

  const saveDraft = () => {
    if (draft) saveMemo(draft, { onSuccess: closeDraft });
  };

  /** 고치던 메모를 지운다. */
  const deleteDraft = () => {
    if (draft?.id) deleteMemo(draft.id, { onSuccess: closeDraft });
  };

  return {
    draft,
    hasChanges,
    /** 지문의 메모에 새로 쓰고 있는 메모까지 더한 것. 폼도 메모가 들어갈 자리에 놓인다. */
    memos: draft && !savedMemo ? [...script.memos, draft] : script.memos,
    openDraft,
    closeDraft,
    changeDraft,
    saveDraft,
    deleteDraft,
    isPending: isSaving || isDeleting,
    error,
  };
};

export type DraftMemo = ReturnType<typeof useDraftMemo>;
