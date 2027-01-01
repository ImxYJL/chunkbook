package com.chunkbook;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import com.jayway.jsonpath.JsonPath;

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

	/** 이미 가입한 유저가 다른 기기에서 로그인한다. */
	protected TestBrowser login(String email) {
		TestBrowser browser = openApp();
		browser.post("/api/auth/login", """
				{ "email": "%s", "password": "password123" }
				""".formatted(email)).expectStatus().isOk();
		return browser;
	}

	/** 지문을 만들고 id를 준다. */
	protected int createScript(TestBrowser browser, String title) {
		return (int) read(bodyOf(browser.post("/api/scripts", """
				{ "title": "%s", "bodyMd": "Hello." }
				""".formatted(title)), 201), "$.id");
	}

	/** 지문 없이 표현을 저장하고 id를 준다. */
	protected int createExpression(TestBrowser browser, String type, String textEn) {
		return (int) read(bodyOf(browser.post("/api/expressions", """
				{ "type": "%s", "textEn": "%s", "meaningKo": "뜻", "examples": [{ "en": "Example." }] }
				""".formatted(type, textEn)), 201), "$.expression.id");
	}

	/** 지문에서 구동사를 골라 저장하고 id를 준다. 이미 있는 표현이면 합쳐진다. */
	protected int createExpressionFromScript(TestBrowser browser, String textEn, int scriptId, String sentence) {
		String saved = browser.post("/api/expressions", """
				{ "type": "PHRASAL_VERB", "textEn": "%s", "meaningKo": "뜻", "scriptId": %d, "sourceEn": "%s" }
				""".formatted(textEn, scriptId, sentence))
				.expectStatus().is2xxSuccessful()
				.expectBody(String.class).returnResult().getResponseBody();
		return (int) read(saved, "$.expression.id");
	}

	/**
	 * 순서를 보는 테스트에 쓰는 긴 글. 순서를 정해 주지 않으면 DB는 고친 줄을 맨 뒤에 둘 때가 있는데,
	 * 짧은 글 몇 개로는 그런 일이 생기지 않아서 order by를 빠뜨려도 통과한다.
	 */
	protected static String longTextOf(String letter) {
		return letter.repeat(1_900);
	}

	/** 요청 두 개를 동시에 보내고 상태 코드를 모아서 준다. */
	protected List<Integer> sendAtOnce(Callable<ResponseSpec> first, Callable<ResponseSpec> second) throws Exception {
		CountDownLatch start = new CountDownLatch(1);
		try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
			List<Future<Integer>> statuses = Stream.of(first, second)
					.map(request -> executor.submit(() -> {
						start.await();
						return request.call().returnResult().getStatus().value();
					}))
					.toList();
			start.countDown();
			return List.of(statuses.get(0).get(), statuses.get(1).get());
		}
	}

	/** 상태 코드를 확인하고 응답 본문(JSON)을 꺼낸다. */
	protected String bodyOf(ResponseSpec response, int expectedStatus) {
		return response.expectStatus().isEqualTo(expectedStatus)
				.expectBody(String.class).returnResult().getResponseBody();
	}

	protected Object read(String json, String path) {
		return JsonPath.read(json, path);
	}

	protected List<String> readStrings(String json, String path) {
		return JsonPath.read(json, path);
	}

	protected List<Integer> readInts(String json, String path) {
		return JsonPath.read(json, path);
	}

	protected Instant readTime(String json, String path) {
		return Instant.parse((String) read(json, path));
	}

	protected int countRows(String table) {
		return jdbc.queryForObject("select count(*) from " + table, Integer.class);
	}

}
