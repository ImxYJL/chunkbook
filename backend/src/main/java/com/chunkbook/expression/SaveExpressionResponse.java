package com.chunkbook.expression;

/** merged가 true면 새로 만들지 않고 이미 있던 표현에 합쳤다는 뜻이다. */
public record SaveExpressionResponse(boolean merged, ExpressionResponse expression) {
}
