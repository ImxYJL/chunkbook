package com.chunkbook.user;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import jakarta.persistence.LockModeType;

public interface UserRepository extends JpaRepository<User, Long> {

	Optional<User> findByEmail(String email);

	boolean existsByEmail(String email);

	/**
	 * 유저를 찾으면서 그 행을 잠근다. 같은 유저를 잠그려는 다음 요청은 앞의 트랜잭션이 끝날 때까지 기다린다.
	 * 한 유저의 요청을 한 번에 하나씩 처리해야 할 때 쓴다. 조회만 하는 요청은 기다리지 않는다.
	 */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<User> findWithLockById(Long id);

}
