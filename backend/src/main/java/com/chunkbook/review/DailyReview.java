package com.chunkbook.review;

import java.time.LocalDate;

/** 하루 동안 플래시카드를 몇 번 넘겼는지. 잔디 한 칸이다. */
public record DailyReview(LocalDate date, long count) {
}
