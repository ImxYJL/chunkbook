package com.chunkbook.expression;

import java.util.List;

/** 하나씩 저장했을 때의 응답을 보낸 순서대로 모은 것이다. */
public record BulkSaveResponse(List<SaveExpressionResponse> items) {
}
