package com.chunkbook.memo;

public record MemoResponse(Long id, String sentenceEn, String contentMd) {

	public static MemoResponse from(Memo memo) {
		return new MemoResponse(memo.getId(), memo.getSentenceEn(), memo.getContentMd());
	}

}
