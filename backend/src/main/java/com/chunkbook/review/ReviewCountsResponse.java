package com.chunkbook.review;

/** 카드 고르기 화면의 장수. 오늘 복습, 전체, 별이 많은 것. */
public record ReviewCountsResponse(long today, long all, long marked) {
}
