package com.chunkbook.common;

public final class TextUtils {

	private TextUtils() {
	}

	/** 앞뒤 공백을 지운다. 남는 글자가 없으면 빈 문자열 대신 null을 준다(docs/api.md 공통 규칙). */
	public static String stripToNull(String text) {
		return text == null || text.isBlank() ? null : text.strip();
	}

}
