package com.chunkbook.expression;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ExpressionRepository extends JpaRepository<Expression, Long> {

	Optional<Expression> findByIdAndUserId(Long id, Long userId);

	List<Expression> findByIdInAndUserIdOrderById(Collection<Long> ids, Long userId);

	/** 영어가 같은 표현. 대소문자와 앞뒤 공백은 무시한다. DB의 unique 인덱스(uq_expression_user_text)와 같은 기준이다. */
	@Query("""
			select e from Expression e
			where e.user.id = :userId and lower(trim(e.textEn)) = lower(trim(:textEn))
			""")
	Optional<Expression> findSame(Long userId, String textEn);

	/**
	 * 이 지문의 표현을 저장한 순서대로 준다. 출처나 예문이 이 지문에서 온 표현이다.
	 * 예문까지 한 번에 읽는다(join fetch). 그러지 않으면 표현마다 예문을 찾는 쿼리가 하나씩 더 나간다.
	 */
	@Query("""
			select e from Expression e left join fetch e.examples
			where e.user.id = :userId and e.id in (
				select sourced.id from Expression sourced where sourced.script.id = :scriptId
				union
				select example.expression.id from Example example where example.script.id = :scriptId)
			order by e.id
			""")
	List<Expression> findByScript(Long userId, Long scriptId);

	/**
	 * 오늘 보여 줄 표현을 아무거나 고른다. random()으로 섞으면 부를 때마다 바뀌므로, id에 날짜를 붙여서
	 * 뒤섞은 값(md5)의 순서로 준다. 하루 동안은 순서가 그대로이고 날짜가 바뀌면 순서도 바뀐다.
	 */
	@Query("""
			select e from Expression e
			where e.user.id = :userId and e.type in :types
			order by md5(concat(cast(e.id as string), :date))
			""")
	List<Expression> findPicksOfDay(Long userId, Collection<ExpressionType> types, String date, Limit limit);

	/**
	 * 단어장 목록. cursor보다 먼저 만든 표현을 최근 것부터 준다.
	 * scriptId가 null이면 지문으로 거르지 않는다. withoutScript가 true면 출처와 예문 모두 지문에 연결되지 않은 것만 준다.
	 */
	@Query("""
			select new com.chunkbook.expression.ExpressionListItem(
				e.id, e.type, e.textEn, e.meaningKo, e.importance, e.checkCount, s.id, s.title)
			from Expression e left join e.script s
			where e.user.id = :userId and e.id < :cursor
				and e.type in :types and e.checkCount >= :minCheck and e.importance >= :minImportance
				and (:scriptId is null or e.id in (
					select sourced.id from Expression sourced where sourced.script.id = :scriptId
					union
					select example.expression.id from Example example where example.script.id = :scriptId))
				and (:withoutScript = false or (e.script is null and not exists (
					select example.id from Example example
					where example.expression = e and example.script is not null)))
			order by e.id desc
			""")
	List<ExpressionListItem> findListItems(Long userId, Long scriptId, boolean withoutScript,
			Collection<ExpressionType> types, int minCheck, int minImportance, Long cursor, Limit limit);

}
