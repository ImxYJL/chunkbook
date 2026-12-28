package com.chunkbook.expression;

import com.chunkbook.common.TextUtils;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 표현을 저장하고 고칠 때 같이 보내는 예문. id는 이미 있는 예문을 고칠 때만 쓴다. */
public record ExampleRequest(
		Long id,

		@NotBlank(message = "예문을 입력해 주세요.")
		@Size(max = 2_000, message = "예문은 2,000자까지 쓸 수 있어요.")
		String en,

		@Size(max = 2_000, message = "해석은 2,000자까지 쓸 수 있어요.")
		String ko) {

	public ExampleRequest {
		en = TextUtils.stripToNull(en);
		ko = TextUtils.stripToNull(ko);
	}

}
