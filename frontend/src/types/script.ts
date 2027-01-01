import type { Expression } from './expression';
import type { Memo } from './memo';
import type { Tag } from './tag';

/** 이 지문의 표현. sentences는 이 지문에서 온 문장이고, 본문에서 찾아 표시한다. */
export type ScriptExpression = Pick<
  Expression,
  'id' | 'type' | 'textEn' | 'meaningKo'
> & { sentences: string[] };

export type Script = {
  id: number;
  title: string;
  emoji: string | null;
  tags: Tag[];
  bodyMd: string;
  translationKo: string | null;
  expressions: ScriptExpression[];
  memos: Memo[];
  createdAt: string;
  updatedAt: string;
};

/** 목록에 나오는 지문. 본문은 들어 있지 않다. */
export type ScriptItem = Pick<Script, 'id' | 'title' | 'emoji' | 'createdAt'> & {
  tagNames: string[];
  expressionCount: number;
};
