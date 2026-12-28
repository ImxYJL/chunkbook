package com.chunkbook.review;

import jakarta.validation.constraints.NotNull;

public record ReviewRequest(
		@NotNull(message = "채점할 표현이 없어요.")
		Long expressionId,

		@NotNull(message = "모르겠다, 패스, 암기함 중에 골라 주세요.")
		ReviewResult result) {
}
