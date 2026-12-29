package com.chunkbook.expression;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** 표현 여러 개를 한 번에 저장하는 요청. 안의 표현 하나하나는 하나씩 저장할 때와 똑같이 검사한다. */
public record BulkSaveRequest(
		@NotEmpty(message = "저장할 표현이 없어요.")
		@Size(max = 100, message = "한 번에 100개까지 저장할 수 있어요.")
		List<@NotNull @Valid SaveExpressionRequest> expressions) {
}
