package com.chunkbook.expression;

import java.time.Instant;
import java.util.List;

import com.chunkbook.script.Script;
import com.chunkbook.script.ScriptSummary;
import com.chunkbook.tag.TagResponse;

/** 표현 상세. tags는 출처 지문의 태그다. */
public record ExpressionResponse(Long id, ExpressionType type, PhrasalKind phrasalKind, String textEn,
		String meaningKo, String sourceEn, String sourceKo, ScriptSummary script, List<TagResponse> tags,
		List<ExampleResponse> examples, int importance, int checkCount, int level, Instant nextReviewAt,
		Instant createdAt, Instant updatedAt) {

	public static ExpressionResponse from(Expression expression) {
		Script script = expression.getScript();
		return new ExpressionResponse(expression.getId(), expression.getType(), expression.getPhrasalKind(),
				expression.getTextEn(), expression.getMeaningKo(), expression.getSourceEn(), expression.getSourceKo(),
				ScriptSummary.from(script), script == null ? List.of() : TagResponse.listOf(script.getTags()),
				expression.getExamples().stream().map(ExampleResponse::from).toList(),
				expression.getImportance(), expression.getCheckCount(), expression.getLevel(),
				expression.getNextReviewAt(), expression.getCreatedAt(), expression.getUpdatedAt());
	}

	public record ExampleResponse(Long id, String en, String ko) {

		public static ExampleResponse from(Example example) {
			return new ExampleResponse(example.getId(), example.getEn(), example.getKo());
		}

	}

}
