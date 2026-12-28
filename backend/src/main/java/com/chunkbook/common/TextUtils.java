package com.chunkbook.common;

public final class TextUtils {

	private TextUtils() {
	}

	/** 앞뒤 공백을 지운다. 남는 글자가 없으면 빈 문자열 대신 null을 준다(docs/api.md 공통 규칙). */
	public static String stripToNull(String text) {
		return text == null || text.isBlank() ? null : text.strip();
	}

	/** 줄바꿈과 이어진 공백을 한 칸으로 바꾼다. (?U)를 붙이면 웹에서 복사한 글에 섞여 있는 특수한 공백도 찾는다. */
	public static String collapseSpaces(String text) {
		return text == null ? null : text.replaceAll("(?U)\\s+", " ");
	}

}
