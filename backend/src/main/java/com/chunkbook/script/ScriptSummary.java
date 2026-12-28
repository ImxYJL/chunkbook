package com.chunkbook.script;

/** 표현 응답에 담는 출처 지문. */
public record ScriptSummary(Long id, String title) {

	/** 연결된 지문이 없으면 null이다. */
	public static ScriptSummary from(Script script) {
		return script == null ? null : new ScriptSummary(script.getId(), script.getTitle());
	}

	/** 쿼리에서 지문의 id와 제목만 읽었을 때 쓴다. 연결된 지문이 없으면 null이다. */
	public static ScriptSummary of(Long id, String title) {
		return id == null ? null : new ScriptSummary(id, title);
	}

}
