package com.chunkbook.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseCookie;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;

/** docs/test-checklist.md의 "가입과 로그인", "로그인 상태" 표를 옮긴 테스트. */
class AuthApiTest extends ApiTest {

	// 가입과 로그인

	@Test
	@DisplayName("가입하면 바로 로그인되고, 이름 앞뒤 공백은 지워진다")
	void signupLogsIn() {
		TestBrowser browser = openApp();

		browser.post("/api/auth/signup", """
				{ "name": " 홍길동 ", "email": "me@example.com", "password": "password123" }
				""")
				.expectStatus().isCreated()
				.expectBody()
				.jsonPath("$.id").isNumber()
				.jsonPath("$.email").isEqualTo("me@example.com")
				.jsonPath("$.name").isEqualTo("홍길동");

		browser.get("/api/auth/me")
				.expectStatus().isOk()
				.expectBody()
				.jsonPath("$.email").isEqualTo("me@example.com")
				.jsonPath("$.name").isEqualTo("홍길동");
	}

	@Test
	@DisplayName("이메일의 대소문자와 앞뒤 공백이 달라도 로그인된다")
	void emailIgnoresCaseAndSpaces() {
		openApp().post("/api/auth/signup", signupJson(" Me@Example.com ", "password123"))
				.expectStatus().isCreated()
				.expectBody().jsonPath("$.email").isEqualTo("me@example.com");

		openApp().post("/api/auth/login", loginJson("me@example.COM", "password123"))
				.expectStatus().isOk()
				.expectBody().jsonPath("$.email").isEqualTo("me@example.com");
	}

	@Test
	@DisplayName("이미 가입한 이메일로는 대소문자를 바꿔도 가입할 수 없다")
	void duplicatedEmail() {
		signup("me@example.com");

		openApp().post("/api/auth/signup", signupJson("ME@example.com", "password123"))
				.expectStatus().isEqualTo(409)
				.expectBody().jsonPath("$.code").isEqualTo("EMAIL_TAKEN");

		assertThat(countRows("users")).isEqualTo(1);
	}

	@Test
	@DisplayName("같은 이메일로 동시에 가입하면 하나만 성공하고 나머지는 409다")
	void signupTwiceAtOnce() throws Exception {
		TestBrowser first = openApp();
		TestBrowser second = openApp();
		CountDownLatch start = new CountDownLatch(1);

		List<Integer> statuses;
		try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
			List<Future<Integer>> results = List.of(first, second).stream()
					.map(browser -> executor.submit(() -> {
						start.await();
						return browser.post("/api/auth/signup", signupJson("me@example.com", "password123"))
								.returnResult().getStatus().value();
					}))
					.toList();
			start.countDown();
			statuses = List.of(results.get(0).get(), results.get(1).get());
		}

		assertThat(statuses).containsExactlyInAnyOrder(201, 409);
		assertThat(countRows("users")).isEqualTo(1);
	}

	@Test
	@DisplayName("비밀번호가 틀렸을 때와 가입하지 않은 이메일일 때의 응답이 똑같다")
	void loginFailureDoesNotTellWhy() {
		signup("me@example.com");

		String wrongPassword = openApp().post("/api/auth/login", loginJson("me@example.com", "password124"))
				.expectStatus().isUnauthorized()
				.expectBody(String.class).returnResult().getResponseBody();
		String unknownEmail = openApp().post("/api/auth/login", loginJson("nobody@example.com", "password123"))
				.expectStatus().isUnauthorized()
				.expectBody(String.class).returnResult().getResponseBody();

		assertThat(wrongPassword).contains("LOGIN_FAILED");
		assertThat(unknownEmail).isEqualTo(wrongPassword);
	}

	@Test
	@DisplayName("가입 칸이 여러 개 틀리면 칸마다 에러를 알려 준다")
	void signupFieldErrors() {
		openApp().post("/api/auth/signup", """
				{ "name": "  ", "email": "me.example.com" }
				""")
				.expectStatus().isBadRequest()
				.expectBody()
				.jsonPath("$.code").isEqualTo("INVALID_INPUT")
				.jsonPath("$.fieldErrors[*].field").value(List.class,
						fields -> assertThat(fields).containsExactlyInAnyOrder("name", "email", "password"))
				.jsonPath("$.fieldErrors[?(@.field == 'name')].message").isEqualTo("이름을 입력해 주세요.");

		assertThat(countRows("users")).isZero();
	}

	@Test
	@DisplayName("비밀번호가 8자보다 짧거나 72바이트를 넘으면 400이다")
	void passwordOutOfRange() {
		String sevenLetters = "1234567";
		String seventyThreeBytes = "가".repeat(24) + "a"; // 한글은 한 글자에 3바이트

		for (String password : List.of(sevenLetters, seventyThreeBytes)) {
			openApp().post("/api/auth/signup", signupJson("me@example.com", password))
					.expectStatus().isBadRequest()
					.expectBody()
					.jsonPath("$.code").isEqualTo("INVALID_INPUT")
					.jsonPath("$.fieldErrors.length()").isEqualTo(1)
					.jsonPath("$.fieldErrors[0].field").isEqualTo("password");
		}

		assertThat(countRows("users")).isZero();
	}

	@Test
	@DisplayName("비밀번호가 딱 8자이거나 딱 72바이트면 가입하고 로그인할 수 있다")
	void passwordAtTheLimit() {
		String eightLetters = "12345678";
		String seventyTwoBytes = "가".repeat(24);

		openApp().post("/api/auth/signup", signupJson("short@example.com", eightLetters)).expectStatus().isCreated();
		openApp().post("/api/auth/signup", signupJson("long@example.com", seventyTwoBytes)).expectStatus().isCreated();

		openApp().post("/api/auth/login", loginJson("short@example.com", eightLetters)).expectStatus().isOk();
		openApp().post("/api/auth/login", loginJson("long@example.com", seventyTwoBytes)).expectStatus().isOk();
	}

	@Test
	@DisplayName("비밀번호는 해시로만 저장하고, 세션에는 해시도 넣지 않는다")
	void passwordIsNeverStored() {
		signup("me@example.com");

		String passwordHash = jdbc.queryForObject("select password_hash from users", String.class);
		assertThat(passwordHash).startsWith("{bcrypt}$2a$").doesNotContain("password123");

		byte[] bytes = jdbc.queryForObject("select attribute_bytes from spring_session_attributes", byte[].class);
		String session = new String(bytes, StandardCharsets.ISO_8859_1);
		assertThat(session).contains("me@example.com").doesNotContain("password123", "$2a$");
	}

	// 로그인 상태

	@Test
	@DisplayName("세션 쿠키는 JavaScript로 못 읽고, 다른 사이트의 POST에 따라가지 않고, 30일 간다")
	void sessionCookie() {
		ResponseCookie session = signup("me@example.com").getCookie("SESSION");

		assertThat(session.isHttpOnly()).isTrue();
		assertThat(session.getSameSite()).isEqualTo("Lax");
		assertThat(session.getMaxAge()).isEqualTo(Duration.ofDays(30));
		assertThat(jdbc.queryForObject("select max_inactive_interval from spring_session", Integer.class))
				.isEqualTo(2_592_000); // 30일을 초로 바꾼 값
	}

	@Test
	@DisplayName("로그인하지 않으면 401이고 DB에 세션이 쌓이지 않는다")
	void anonymousRequest() {
		TestBrowser browser = openApp();

		browser.get("/api/auth/me")
				.expectStatus().isUnauthorized()
				.expectBody().jsonPath("$.code").isEqualTo("UNAUTHENTICATED");
		browser.get("/api/scripts").expectStatus().isUnauthorized();
		browser.post("/api/scripts", "{}").expectStatus().isUnauthorized();

		assertThat(countRows("spring_session")).isZero();
	}

	@Test
	@DisplayName("다시 로그인하면 세션 id가 바뀌고 예전 id는 쓸 수 없다")
	void loginChangesSessionId() {
		signup("friend@example.com");
		TestBrowser browser = signup("me@example.com");
		ResponseCookie before = browser.getCookie("SESSION");

		browser.post("/api/auth/login", loginJson("friend@example.com", "password123")).expectStatus().isOk();

		browser.get("/api/auth/me").expectBody().jsonPath("$.email").isEqualTo("friend@example.com");
		assertThat(browser.getCookie("SESSION").getValue()).isNotEqualTo(before.getValue());
		browserWith(before).get("/api/auth/me").expectStatus().isUnauthorized();
	}

	@Test
	@DisplayName("로그아웃한 세션 쿠키는 다시 쓸 수 없다")
	void logout() {
		TestBrowser browser = signup("me@example.com");
		ResponseCookie session = browser.getCookie("SESSION");
		browserWith(session).get("/api/auth/me").expectStatus().isOk();

		browser.post("/api/auth/logout", "").expectStatus().isNoContent();

		browser.get("/api/auth/me").expectStatus().isUnauthorized();
		browserWith(session).get("/api/auth/me").expectStatus().isUnauthorized();
	}

	@Test
	@DisplayName("로그아웃하고 me를 부른 다음에는 바로 다시 로그인할 수 있다")
	void loginAgainAfterLogout() {
		TestBrowser browser = signup("me@example.com");
		browser.post("/api/auth/logout", "").expectStatus().isNoContent();

		browser.get("/api/auth/me");

		browser.post("/api/auth/login", loginJson("me@example.com", "password123")).expectStatus().isOk();
	}

	@Test
	@DisplayName("로그인하지 않고 로그아웃해도 204다")
	void logoutWithoutLogin() {
		openApp().post("/api/auth/logout", "").expectStatus().isNoContent();
	}

	@Test
	@DisplayName("CSRF 헤더가 없는 쓰기 요청은 403이고 아무것도 바뀌지 않는다")
	void requestFromOtherSite() {
		TestBrowser browser = signup("me@example.com");

		browser.postFromOtherSite("/api/auth/logout", "")
				.expectStatus().isForbidden()
				.expectBody().jsonPath("$.code").isEqualTo("FORBIDDEN");
		browser.postFromOtherSite("/api/auth/signup", signupJson("other@example.com", "password123"))
				.expectStatus().isForbidden();

		browser.get("/api/auth/me")
				.expectStatus().isOk()
				.expectBody().jsonPath("$.email").isEqualTo("me@example.com");
		assertThat(countRows("users")).isEqualTo(1);
	}

	/** 새 브라우저로 가입한다. 비밀번호는 password123이다. */
	private TestBrowser signup(String email) {
		TestBrowser browser = openApp();
		browser.post("/api/auth/signup", signupJson(email, "password123")).expectStatus().isCreated();
		return browser;
	}

	/** 세션 쿠키를 훔쳐 온 다른 브라우저. */
	private TestBrowser browserWith(ResponseCookie session) {
		TestBrowser browser = openApp();
		browser.setCookie(session);
		return browser;
	}

	private String signupJson(String email, String password) {
		return """
				{ "name": "홍길동", "email": "%s", "password": "%s" }
				""".formatted(email, password);
	}

	private String loginJson(String email, String password) {
		return """
				{ "email": "%s", "password": "%s" }
				""".formatted(email, password);
	}

}
