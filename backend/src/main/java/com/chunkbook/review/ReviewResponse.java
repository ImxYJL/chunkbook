package com.chunkbook.review;

import java.time.Instant;

import com.chunkbook.expression.Expression;

/** 채점한 뒤의 상태. */
public record ReviewResponse(Long expressionId, int level, Instant nextReviewAt, int checkCount) {

	public static ReviewResponse from(Expression expression) {
		return new ReviewResponse(expression.getId(), expression.getLevel(), expression.getNextReviewAt(),
				expression.getCheckCount());
	}

}
