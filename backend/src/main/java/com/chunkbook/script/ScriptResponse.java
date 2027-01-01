package com.chunkbook.script;

import java.time.Instant;
import java.util.List;

import com.chunkbook.expression.Expression;
import com.chunkbook.expression.ExpressionType;
import com.chunkbook.memo.Memo;
import com.chunkbook.memo.MemoResponse;
import com.chunkbook.tag.TagResponse;

public record ScriptResponse(Long id, String title, String emoji, List<TagResponse> tags, String bodyMd,
		String translationKo, List<ScriptExpression> expressions, List<MemoResponse> memos, Instant createdAt,
		Instant updatedAt) {

	public static ScriptResponse from(Script script, List<Expression> expressions, List<Memo> memos) {
		return new ScriptResponse(script.getId(), script.getTitle(), script.getEmoji(),
				TagResponse.listOf(script.getTags()), script.getBodyMd(), script.getTranslationKo(),
				expressions.stream().map(expression -> ScriptExpression.from(expression, script)).toList(),
				memos.stream().map(MemoResponse::from).toList(), script.getCreatedAt(), script.getUpdatedAt());
	}

	/** 이 지문의 표현. sentences는 이 지문에서 온 문장이고, 프론트가 본문에서 찾아 표시한다. */
	public record ScriptExpression(Long id, ExpressionType type, String textEn, String meaningKo,
			List<String> sentences) {

		static ScriptExpression from(Expression expression, Script script) {
			return new ScriptExpression(expression.getId(), expression.getType(), expression.getTextEn(),
					expression.getMeaningKo(), expression.getSentencesFrom(script));
		}

	}

}
