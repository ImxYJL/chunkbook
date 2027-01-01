/** 지문이나 지문의 한 문장에 단 설명. */
export type Memo = {
  id: number;
  /** 메모를 단 문장. 지문 전체에 단 메모면 null. */
  sentenceEn: string | null;
  contentMd: string;
};

/** 쓰고 있는 메모. 아직 저장한 적이 없으면 id가 null이다. */
export type MemoDraft = Omit<Memo, 'id'> & { id: number | null };
