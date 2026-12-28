package com.chunkbook.script;

import java.time.Instant;
import java.util.List;

public record ScriptListItem(Long id, String title, String emoji, List<String> tagNames, long expressionCount,
		Instant createdAt) {

	/** 목록 쿼리가 쓰는 생성자. 태그가 하나도 없으면 tagNames가 null로 온다. */
	public ScriptListItem(Long id, String title, String emoji, String[] tagNames, long expressionCount,
			Instant createdAt) {
		this(id, title, emoji, tagNames == null ? List.of() : List.of(tagNames), expressionCount, createdAt);
	}

}
