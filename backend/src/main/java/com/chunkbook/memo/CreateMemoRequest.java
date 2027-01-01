package com.chunkbook.memo;

import com.chunkbook.common.TextUtils;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateMemoRequest(
		@NotNull(message = "메모를 달 지문이 없어요.")
		Long scriptId,

		/** 비우면 지문 전체에 단 메모다. */
		@Size(max = 2_000, message = "문장이 너무 길어요. 2,000자까지 고를 수 있어요.")
		String sentenceEn,

		@NotBlank(message = "메모를 입력해 주세요.")
		@Size(max = 5_000, message = "메모는 5,000자까지 쓸 수 있어요.")
		String contentMd) {

	/** 위의 검사보다 먼저 실행된다. 내용은 받은 그대로 둔다. 줄 앞의 공백이 목록의 깊이를 정한다. */
	public CreateMemoRequest {
		sentenceEn = TextUtils.stripToNull(TextUtils.collapseSpaces(sentenceEn));
	}

}
