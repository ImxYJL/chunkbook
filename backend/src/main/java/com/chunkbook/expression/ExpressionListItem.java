package com.chunkbook.expression;

import com.chunkbook.script.ScriptSummary;

/** 단어장의 한 줄. */
public record ExpressionListItem(Long id, ExpressionType type, String textEn, String meaningKo, int checkCount,
		ScriptSummary script) {

	/** 목록 쿼리가 쓰는 생성자. 연결된 지문이 없으면 scriptId가 null이다. */
	public ExpressionListItem(Long id, ExpressionType type, String textEn, String meaningKo, int checkCount,
			Long scriptId, String scriptTitle) {
		this(id, type, textEn, meaningKo, checkCount,
				scriptId == null ? null : new ScriptSummary(scriptId, scriptTitle));
	}

}
