package com.chunkbook.common;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

/** "오늘"과 "내일"은 서버가 어느 나라에 있든 한국 날짜로 정한다. */
public final class KoreaDate {

	private static final ZoneId KOREA = ZoneId.of("Asia/Seoul");

	private KoreaDate() {
	}

	/** 이 시간에 한국은 며칠인지. */
	public static LocalDate at(Instant time) {
		return LocalDate.ofInstant(time, KOREA);
	}

	/** 그날이 시작하는 한국 시간 0시. */
	public static Instant startOf(LocalDate date) {
		return date.atStartOfDay(KOREA).toInstant();
	}

}
