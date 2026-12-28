package com.chunkbook.common;

import java.util.List;
import java.util.function.Function;

/** 목록 한 쪽. 다음 쪽이 없으면 nextCursor가 null이다. */
public record PageResponse<T>(List<T> items, String nextCursor) {

	/**
	 * 한 쪽 개수(limit)보다 하나 더 읽은 목록을 받는다. 하나가 더 있으면 다음 쪽이 있다는 뜻이다.
	 * nextCursor는 이 쪽의 마지막 id다.
	 */
	public static <T> PageResponse<T> of(List<T> rows, int limit, Function<T, Long> getId) {
		if (rows.size() <= limit) {
			return new PageResponse<>(rows, null);
		}

		List<T> items = rows.subList(0, limit);
		return new PageResponse<>(items, getId.apply(items.getLast()).toString());
	}

}
