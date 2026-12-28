package com.chunkbook.expression;

import java.util.Set;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** 단어장의 별 체크. 고른 표현의 id를 보낸다. */
public record CheckRequest(
		@NotEmpty(message = "표현을 골라 주세요.")
		@Size(max = 100, message = "한 번에 100개까지 고를 수 있어요.")
		Set<@NotNull Long> expressionIds) {
}
