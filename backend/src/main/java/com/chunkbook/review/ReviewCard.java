package com.chunkbook.review;

import com.chunkbook.expression.ExpressionType;
import com.chunkbook.script.ScriptSummary;

/** 플래시카드 한 장. */
public record ReviewCard(Long id, ExpressionType type, String textEn, String meaningKo, String sentenceEn,
		String sentenceKo, ScriptSummary script) {

	/** 카드 쿼리가 쓰는 생성자. */
	public ReviewCard(Long id, ExpressionType type, String textEn, String meaningKo, String sentenceEn,
			String sentenceKo, Long scriptId, String scriptTitle) {
		this(id, type, textEn, meaningKo, sentenceEn, sentenceKo, ScriptSummary.of(scriptId, scriptTitle));
	}

}
