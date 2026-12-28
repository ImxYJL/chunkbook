package com.chunkbook.tag;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TagRepository extends JpaRepository<Tag, Long> {

	/** 이름이 같은 태그. 대소문자와 앞뒤 공백은 무시한다. DB의 unique 인덱스(uq_tag_user_name)와 같은 기준이다. */
	@Query("""
			select t from Tag t
			where t.user.id = :userId and lower(trim(t.name)) = lower(trim(:name))
			""")
	Optional<Tag> findSame(Long userId, String name);

	/** 지문에 붙어 있는 태그. 많이 붙은 것부터 주고, 같으면 먼저 만든 것부터 준다. */
	@Query("""
			select t from Script s join s.tags t
			where s.user.id = :userId
			group by t
			order by count(s) desc, t.id
			""")
	List<Tag> findInUse(Long userId);

}
