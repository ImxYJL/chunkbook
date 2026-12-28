package com.chunkbook;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * API 테스트가 상속하는 클래스. 앱을 빈 포트에 진짜로 켜 놓고 HTTP로 요청을 보낸다.
 *
 * 흔히 쓰는 MockMvc는 서버를 켜지 않아서, 세션 쿠키 설정(HttpOnly, SameSite, 30일)이 빠진 채로 돈다.
 * 로그인을 확인하려면 진짜 서버여야 한다.
 */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@Import(TestcontainersConfig.class)
public abstract class ApiTest {

	@LocalServerPort
	private int port;

	@Autowired
	protected JdbcTemplate jdbc;

	/** 테스트마다 빈 DB에서 시작한다. 요청은 서버가 처리하고 커밋하므로 @Transactional로는 되돌릴 수 없다. */
	@BeforeEach
	void clearTables() {
		jdbc.execute("truncate table users, spring_session cascade");
	}

	/** 브라우저를 새로 열고 앱에 들어간다. 프론트처럼 me부터 불러서 CSRF 쿠키를 받아 둔다. */
	protected TestBrowser openApp() {
		TestBrowser browser = new TestBrowser("http://localhost:" + port);
		browser.get("/api/auth/me");
		return browser;
	}

	/** 새 브라우저로 가입한다. 바로 로그인된 상태가 된다. 비밀번호는 password123이다. */
	protected TestBrowser signup(String email) {
		TestBrowser browser = openApp();
		browser.post("/api/auth/signup", """
				{ "name": "홍길동", "email": "%s", "password": "password123" }
				""".formatted(email)).expectStatus().isCreated();
		return browser;
	}

	protected int countRows(String table) {
		return jdbc.queryForObject("select count(*) from " + table, Integer.class);
	}

}
