package com.chunkbook.expression;

import java.util.List;

import com.chunkbook.common.TextUtils;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateExpressionRequest(
		@NotNull(message = "종류를 골라 주세요.")
		ExpressionType type,

		PhrasalKind phrasalKind,

		@NotBlank(message = "영어를 입력해 주세요.")
		@Size(max = 500, message = "영어는 500자까지 쓸 수 있어요.")
		String textEn,

		@NotBlank(message = "뜻을 입력해 주세요.")
		@Size(max = 500, message = "뜻은 500자까지 쓸 수 있어요.")
		String meaningKo,

		@NotNull(message = "중요도를 골라 주세요.")
		@Min(value = Expression.MIN_IMPORTANCE, message = "중요도는 1부터 3까지 고를 수 있어요.")
		@Max(value = Expression.MAX_IMPORTANCE, message = "중요도는 1부터 3까지 고를 수 있어요.")
		Integer importance,

		@Size(max = 2_000, message = "출처 문장은 2,000자까지 쓸 수 있어요.")
		String sourceEn,

		@Size(max = 2_000, message = "해석은 2,000자까지 쓸 수 있어요.")
		String sourceKo,

		@NotNull(message = "별 개수를 입력해 주세요.")
		@Min(value = 0, message = "별은 0개부터 999개까지 붙일 수 있어요.")
		@Max(value = 999, message = "별은 0개부터 999개까지 붙일 수 있어요.")
		Integer checkCount,

		/** 고친 뒤의 예문 전체. 여기에 없는 예문은 지운다. */
		@Size(max = Expression.MAX_EXAMPLES, message = "예문은 20개까지 쓸 수 있어요.")
		List<@NotNull @Valid ExampleRequest> examples) {

	public UpdateExpressionRequest {
		textEn = TextUtils.stripToNull(TextUtils.collapseSpaces(textEn));
		meaningKo = TextUtils.stripToNull(meaningKo);
		sourceEn = TextUtils.stripToNull(sourceEn);
		sourceKo = TextUtils.stripToNull(sourceKo);
		examples = examples == null ? List.of() : examples;
	}

}
