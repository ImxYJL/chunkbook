package com.chunkbook.expression;

import java.time.Instant;
import java.util.List;

import com.chunkbook.script.ScriptSummary;

/** 표현 상세. */
public record ExpressionResponse(Long id, ExpressionType type, PhrasalKind phrasalKind, String textEn,
		String meaningKo, String sourceEn, String sourceKo, ScriptSummary script, List<ExampleResponse> examples,
		int checkCount, int level, Instant nextReviewAt, Instant createdAt, Instant updatedAt) {

	public static ExpressionResponse from(Expression expression) {
		return new ExpressionResponse(expression.getId(), expression.getType(), expression.getPhrasalKind(),
				expression.getTextEn(), expression.getMeaningKo(), expression.getSourceEn(), expression.getSourceKo(),
				ScriptSummary.from(expression.getScript()),
				expression.getExamples().stream().map(ExampleResponse::from).toList(),
				expression.getCheckCount(), expression.getLevel(), expression.getNextReviewAt(),
				expression.getCreatedAt(), expression.getUpdatedAt());
	}

	public record ExampleResponse(Long id, String en, String ko) {

		public static ExampleResponse from(Example example) {
			return new ExampleResponse(example.getId(), example.getEn(), example.getKo());
		}

	}

}
