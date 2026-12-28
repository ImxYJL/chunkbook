package com.chunkbook.review;

import java.util.List;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewLogRepository extends JpaRepository<ReviewLog, Long> {

	/** 최근 기록부터 limit개. */
	List<ReviewLog> findByExpressionIdAndSourceOrderByIdDesc(Long expressionId, ReviewSource source, Limit limit);

}
