package com.chunkbook.memo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MemoRepository extends JpaRepository<Memo, Long> {

	Optional<Memo> findByIdAndUserId(Long id, Long userId);

	/** 이 지문의 메모를 단 순서대로 준다. */
	List<Memo> findByScriptIdAndUserIdOrderById(Long scriptId, Long userId);

}
