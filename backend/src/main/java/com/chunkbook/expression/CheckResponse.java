package com.chunkbook.expression;

import java.util.List;

public record CheckResponse(List<Item> items) {

	public static CheckResponse from(List<Expression> expressions) {
		return new CheckResponse(expressions.stream()
				.map(expression -> new Item(expression.getId(), expression.getCheckCount()))
				.toList());
	}

	public record Item(Long id, int checkCount) {
	}

}
