package com.chunkbook;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

/** ERD에서 DB에 맡기기로 한 규칙(유니크, 삭제 동작, 기본값)이 실제로 지켜지는지 확인한다. */
@SpringBootTest
@Import(TestcontainersConfig.class)
@Transactional
class SchemaTest {

	@Autowired
	JdbcTemplate jdbc;

	long userId;
	long scriptId;
	long expressionId;

	@BeforeEach
	void setUp() {
		userId = insertUser("me@example.com");
		scriptId = jdbc.queryForObject("""
				insert into script (user_id, title, body_md, created_at, updated_at)
				values (?, '피아노', 'I kept putting it off.', now(), now()) returning id
				""", Long.class, userId);
		expressionId = insertExpression(userId, "put off");
	}

	@Test
	@DisplayName("같은 이메일로 두 번 가입할 수 없다")
	void duplicateEmail() {
		assertThatThrownBy(() -> insertUser("me@example.com"))
				.isInstanceOf(DuplicateKeyException.class);
	}

	@Test
	@DisplayName("새 표현은 레벨 1, 중요도 보통(1), 체크 0이고 바로 복습 대상이다")
	void expressionDefaults() {
		Boolean ok = jdbc.queryForObject("""
				select level = 1 and importance = 1 and check_count = 0 and next_review_at <= now()
				from expression where id = ?
				""", Boolean.class, expressionId);

		assertThat(ok).isTrue();
	}

	@Test
	@DisplayName("대소문자와 앞뒤 공백만 다른 표현은 한 유저가 두 번 저장할 수 없다")
	void duplicateExpression() {
		assertThatThrownBy(() -> insertExpression(userId, " Put Off "))
				.isInstanceOf(DuplicateKeyException.class);
	}

	@Test
	@DisplayName("다른 유저는 같은 표현을 저장할 수 있다")
	void sameExpressionOfAnotherUser() {
		long otherUserId = insertUser("other@example.com");

		insertExpression(otherUserId, "put off");

		assertThat(count("select count(*) from expression where text_en = 'put off'")).isEqualTo(2);
	}

	@Test
	@DisplayName("지문을 지우면 표현은 남고 출처 연결만 끊긴다")
	void deleteScript() {
		jdbc.update("delete from script where id = ?", scriptId);

		assertThat(count("select count(*) from expression where script_id is null and source_en is not null"))
				.isEqualTo(1);
	}

	@Test
	@DisplayName("지문을 지우면 그 지문에서 온 예문도 남고 연결만 끊긴다")
	void deleteScriptOfExample() {
		insertExample();

		jdbc.update("delete from script where id = ?", scriptId);

		assertThat(count("select count(*) from example where script_id is null")).isEqualTo(1);
	}

	@Test
	@DisplayName("표현을 지우면 예문은 같이 지워지고 복습 기록은 남는다")
	void deleteExpression() {
		insertExample();
		jdbc.update("insert into review_log (user_id, expression_id, result, source) values (?, ?, 'KNOWN', 'FLASHCARD')",
				userId, expressionId);

		jdbc.update("delete from expression where id = ?", expressionId);

		assertThat(count("select count(*) from example")).isZero();
		assertThat(count("select count(*) from review_log where expression_id is null")).isEqualTo(1);
	}

	private long insertUser(String email) {
		return jdbc.queryForObject("""
				insert into users (email, password_hash, created_at, updated_at)
				values (?, 'hash', now(), now()) returning id
				""", Long.class, email);
	}

	private long insertExpression(long ownerId, String textEn) {
		return jdbc.queryForObject("""
				insert into expression (user_id, script_id, type, text_en, meaning_ko, source_en, created_at, updated_at)
				values (?, ?, 'PHRASAL_VERB', ?, '미루다', 'I kept **putting it off**.', now(), now()) returning id
				""", Long.class, ownerId, scriptId, textEn);
	}

	private void insertExample() {
		jdbc.update("""
				insert into example (user_id, expression_id, script_id, en, created_at, updated_at)
				values (?, ?, ?, 'Stop **putting off** the dentist.', now(), now())
				""", userId, expressionId, scriptId);
	}

	private long count(String sql) {
		return jdbc.queryForObject(sql, Long.class);
	}

}
