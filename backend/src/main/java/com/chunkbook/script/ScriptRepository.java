package com.chunkbook.script;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface ScriptRepository extends JpaRepository<Script, Long> {

	Optional<Script> findByIdAndUserId(Long id, Long userId);

	/**
	 * cursor보다 먼저 만든 지문을 최근 것부터 준다. tagId가 null이면 태그로 거르지 않는다.
	 * 본문은 길어서 읽지 않고, 목록에 필요한 값만 꺼낸다. 태그 이름은 배열 하나로 모은다(array_agg).
	 * 표현 개수는 출처나 예문이 이 지문에서 온 표현을 센다. union은 겹치는 id를 하나로 합쳐 준다.
	 */
	@Query("""
			select new com.chunkbook.script.ScriptListItem(s.id, s.title, s.emoji,
				(select array_agg(t.name) within group (order by t.id) from s.tags t),
				(select count(e) from Expression e where e.id in (
					select sourced.id from Expression sourced where sourced.script.id = s.id
					union
					select example.expression.id from Example example where example.script.id = s.id)),
				s.createdAt)
			from Script s
			where s.user.id = :userId and s.id < :cursor
				and (:tagId is null or exists (select t.id from s.tags t where t.id = :tagId))
			order by s.id desc
			""")
	List<ScriptListItem> findListItems(Long userId, Long tagId, Long cursor, Limit limit);

	/** 최근에 본 지문부터 준다. 만들고 아직 열지 않은 지문은 만든 때를 본 때로 친다. */
	@Query("""
			select s from Script s
			where s.user.id = :userId
			order by coalesce(s.lastViewedAt, s.createdAt) desc, s.id desc
			""")
	List<Script> findRecentlyViewed(Long userId, Limit limit);

	/** 엔티티를 고쳐서 저장하면 updatedAt도 바뀐다. 보기만 했으니 이 값만 바꾸는 쿼리를 따로 쓴다. */
	@Modifying
	@Query("update Script s set s.lastViewedAt = :viewedAt where s.id = :id")
	void updateLastViewedAt(Long id, Instant viewedAt);

}
