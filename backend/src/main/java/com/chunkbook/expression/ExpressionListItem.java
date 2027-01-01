package com.chunkbook.expression;

import com.chunkbook.script.ScriptSummary;

/** 단어장의 한 줄. */
public record ExpressionListItem(Long id, ExpressionType type, String textEn, String meaningKo, int importance,
		int checkCount, ScriptSummary script) {

	/** 목록 쿼리가 쓰는 생성자. */
	public ExpressionListItem(Long id, ExpressionType type, String textEn, String meaningKo, int importance,
			int checkCount, Long scriptId, String scriptTitle) {
		this(id, type, textEn, meaningKo, importance, checkCount, ScriptSummary.of(scriptId, scriptTitle));
	}

}
