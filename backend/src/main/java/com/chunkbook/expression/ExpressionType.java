package com.chunkbook.expression;

import java.util.Set;

/** WORD 단어, PHRASAL_VERB 구동사, CHUNK 청크, SENTENCE 문장. */
public enum ExpressionType {

	WORD, PHRASAL_VERB, CHUNK, SENTENCE;

	/** 요청에서 고른 종류. 아무것도 고르지 않았으면 모든 종류다. */
	public static Set<ExpressionType> orAll(Set<ExpressionType> types) {
		return types == null || types.isEmpty() ? Set.of(values()) : types;
	}

}
