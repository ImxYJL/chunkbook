package com.chunkbook.review;

import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ReviewLogRepository extends JpaRepository<ReviewLog, Long> {

	/** 최근 기록부터 limit개. */
	List<ReviewLog> findByExpressionIdAndSourceOrderByIdDesc(Long expressionId, ReviewSource source, Limit limit);

	/**
	 * from부터 플래시카드를 넘긴 횟수를 한국 날짜별로 센다. 한 번도 넘기지 않은 날은 빠져 있다.
	 * 시간을 날짜로 바꾸는 문법이 DB마다 달라서 JPQL 대신 PostgreSQL의 SQL로 쓴다.
	 */
	@Query(value = """
			select cast(reviewed_at at time zone 'Asia/Seoul' as date) as review_date, count(*) as review_count
			from review_log
			where user_id = :userId and source = 'FLASHCARD' and reviewed_at >= :from
			group by review_date
			""", nativeQuery = true)
	List<DailyReview> countDaily(Long userId, Instant from);

}
