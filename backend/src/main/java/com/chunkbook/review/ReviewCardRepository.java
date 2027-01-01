package com.chunkbook.review;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import com.chunkbook.expression.Expression;
import com.chunkbook.expression.ExpressionType;

/** 플래시카드로 볼 표현을 고른다. 엔티티를 통째로 읽지 않고 카드에 필요한 값만 꺼내고, random()으로 섞어서 준다. */
public interface ReviewCardRepository extends Repository<Expression, Long> {

	/** 아래 쿼리들의 공통 부분. 카드에는 출처 문장이 나오고, 출처가 없는 표현이면 첫 번째 예문이 나온다. */
	String SELECT_CARDS = """
			select new com.chunkbook.review.ReviewCard(e.id, e.type, e.textEn, e.meaningKo,
				coalesce(e.sourceEn,
					(select example.en from Example example where example.expression = e order by example.id limit 1)),
				case when e.sourceEn is not null then e.sourceKo else
					(select example.ko from Example example where example.expression = e order by example.id limit 1) end,
				s.id, s.title)
			from Expression e left join e.script s
			where e.user.id = :userId and e.type in :types
			""";

	/** 중요도가 높은 것부터 주고, 같은 것끼리만 섞는다. */
	@Query(SELECT_CARDS + "and e.nextReviewAt <= :now order by e.importance desc, random()")
	List<ReviewCard> findDue(Long userId, Collection<ExpressionType> types, Instant now, Limit limit);

	@Query(SELECT_CARDS + "order by random()")
	List<ReviewCard> findAll(Long userId, Collection<ExpressionType> types, Limit limit);

	@Query(SELECT_CARDS + "and e.checkCount >= :minCheck order by random()")
	List<ReviewCard> findMarked(Long userId, Collection<ExpressionType> types, int minCheck, Limit limit);

	/** 출처나 예문이 고른 지문에서 온 표현. */
	@Query(SELECT_CARDS + """
			and e.id in (
				select sourced.id from Expression sourced where sourced.script.id in :scriptIds
				union
				select example.expression.id from Example example where example.script.id in :scriptIds)
			order by random()
			""")
	List<ReviewCard> findByScripts(Long userId, Collection<ExpressionType> types, Collection<Long> scriptIds,
			Limit limit);

	@Query("""
			select new com.chunkbook.review.ReviewCountsResponse(
				count(e) filter (where e.nextReviewAt <= :now),
				count(e),
				count(e) filter (where e.checkCount >= :minCheck))
			from Expression e
			where e.user.id = :userId and e.type in :types
			""")
	ReviewCountsResponse countCards(Long userId, Collection<ExpressionType> types, int minCheck, Instant now);

}
