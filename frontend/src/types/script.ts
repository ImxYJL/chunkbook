export type Script = {
  id: number;
  title: string;
  emoji: string | null;
  bodyMd: string;
  translationKo: string | null;
  createdAt: string;
  updatedAt: string;
};

/** 목록에 나오는 지문. 본문은 들어 있지 않다. */
export type ScriptItem = Pick<Script, 'id' | 'title' | 'emoji' | 'createdAt'>;
