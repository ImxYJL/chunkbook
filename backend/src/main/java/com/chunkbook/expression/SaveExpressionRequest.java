package com.chunkbook.expression;

import java.util.List;

import com.chunkbook.common.TextUtils;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SaveExpressionRequest(
		@NotNull(message = "종류를 골라 주세요.")
		ExpressionType type,

		PhrasalKind phrasalKind,

		@NotBlank(message = "영어를 입력해 주세요.")
		@Size(max = 500, message = "영어는 500자까지 쓸 수 있어요.")
		String textEn,

		@NotBlank(message = "뜻을 입력해 주세요.")
		@Size(max = 500, message = "뜻은 500자까지 쓸 수 있어요.")
		String meaningKo,

		/** 지문에서 골라 저장할 때만 보낸다. */
		Long scriptId,

		@Size(max = 2_000, message = "출처 문장은 2,000자까지 쓸 수 있어요.")
		String sourceEn,

		@Size(max = 2_000, message = "해석은 2,000자까지 쓸 수 있어요.")
		String sourceKo,

		@Size(max = Expression.MAX_EXAMPLES, message = "예문은 20개까지 쓸 수 있어요.")
		List<@NotNull @Valid ExampleRequest> examples) {

	public SaveExpressionRequest {
		textEn = TextUtils.stripToNull(TextUtils.collapseSpaces(textEn));
		meaningKo = TextUtils.stripToNull(meaningKo);
		sourceEn = TextUtils.stripToNull(sourceEn);
		sourceKo = TextUtils.stripToNull(sourceKo);
		examples = examples == null ? List.of() : examples;
	}

}
