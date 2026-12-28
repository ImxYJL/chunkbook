package com.chunkbook.script;

import com.chunkbook.common.TextUtils;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 지문을 만들 때와 수정할 때 모두 쓴다. */
public record ScriptRequest(
		@NotBlank(message = "제목을 입력해 주세요.")
		@Size(max = 200, message = "제목은 200자까지 쓸 수 있어요.")
		String title,

		@Size(max = 20, message = "이모지가 너무 길어요.")
		String emoji,

		@NotBlank(message = "본문을 입력해 주세요.")
		@Size(max = 50_000, message = "본문은 50,000자까지 쓸 수 있어요.")
		String bodyMd,

		@Size(max = 50_000, message = "번역은 50,000자까지 쓸 수 있어요.")
		String translationKo) {

	/** 위의 검사보다 먼저 실행된다. 본문은 받은 그대로 둔다. */
	public ScriptRequest {
		title = TextUtils.stripToNull(title);
		emoji = TextUtils.stripToNull(emoji);
		translationKo = TextUtils.stripToNull(translationKo);
	}

}
