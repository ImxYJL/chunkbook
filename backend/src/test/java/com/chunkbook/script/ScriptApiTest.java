package com.chunkbook.script;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;
import com.jayway.jsonpath.JsonPath;

/** docs/test-checklist.md의 "지문", "목록 넘기기" 표와 "내 데이터"를 옮긴 테스트. */
class ScriptApiTest extends ApiTest {

	// 지문

	@Test
	@DisplayName("지문을 만들면 본문은 보낸 그대로, 나머지는 앞뒤 공백을 지우고 저장한다")
	void createAndOpen() {
		TestBrowser browser = signup("me@example.com");

		String created = bodyOf(browser.post("/api/scripts", """
				{
				  "title": " 피아노 ",
				  "emoji": " 🎹 ",
				  "bodyMd": "\\n  I kept **putting it off**.\\n\\n",
				  "translationKo": "\\n계속 미뤘어.\\n"
				}
				"""), 201);
		String opened = bodyOf(browser.get("/api/scripts/" + idOf(created)), 200);

		for (String script : List.of(created, opened)) {
			assertThat(read(script, "$.title")).isEqualTo("피아노");
			assertThat(read(script, "$.emoji")).isEqualTo("🎹");
			assertThat(read(script, "$.bodyMd")).isEqualTo("\n  I kept **putting it off**.\n\n");
			assertThat(read(script, "$.translationKo")).isEqualTo("계속 미뤘어.");
		}
	}

	@Test
	@DisplayName("이모지와 번역이 비어 있으면 null로 저장한다")
	void blankIsNull() {
		String created = bodyOf(signup("me@example.com").post("/api/scripts", """
				{ "title": "피아노", "emoji": "", "bodyMd": "Hello.", "translationKo": " \\n " }
				"""), 201);

		assertThat(read(created, "$.emoji")).isNull();
		assertThat(read(created, "$.translationKo")).isNull();
		assertThat(jdbc.queryForObject("select count(*) from script where emoji is null and translation_ko is null",
				Integer.class)).isEqualTo(1);
	}

	@Test
	@DisplayName("제목과 본문이 비어 있으면 두 칸의 에러를 한 번에 알려 준다")
	void requiredFields() {
		signup("me@example.com").post("/api/scripts", """
				{ "title": " ", "bodyMd": "\\n" }
				""")
				.expectStatus().isBadRequest()
				.expectBody()
				.jsonPath("$.code").isEqualTo("INVALID_INPUT")
				.jsonPath("$.fieldErrors[*].field").value(List.class,
						fields -> assertThat(fields).containsExactlyInAnyOrder("title", "bodyMd"));

		assertThat(countRows("script")).isZero();
	}

	@Test
	@DisplayName("길이 제한에 딱 맞으면 저장하고, 한 글자라도 넘으면 400이다")
	void lengthLimits() {
		TestBrowser browser = signup("me@example.com");
		String json = """
				{ "title": "%s", "emoji": "%s", "bodyMd": "%s", "translationKo": "%s" }
				""";

		browser.post("/api/scripts", json.formatted(
				"가".repeat(200), "a".repeat(20), "a".repeat(50_000), "가".repeat(50_000)))
				.expectStatus().isCreated();
		browser.post("/api/scripts", json.formatted(
				"가".repeat(201), "a".repeat(21), "a".repeat(50_001), "가".repeat(50_001)))
				.expectStatus().isBadRequest()
				.expectBody()
				.jsonPath("$.fieldErrors[*].field").value(List.class,
						fields -> assertThat(fields).containsExactlyInAnyOrder("title", "emoji", "bodyMd", "translationKo"));

		assertThat(countRows("script")).isEqualTo(1);
	}

	@Test
	@DisplayName("제목과 본문을 비워서 고칠 수 없다")
	void updateWithBlankFields() {
		TestBrowser browser = signup("me@example.com");
		int id = createScript(browser, "피아노");

		browser.put("/api/scripts/" + id, """
				{ "title": "", "bodyMd": "" }
				""")
				.expectStatus().isBadRequest()
				.expectBody()
				.jsonPath("$.fieldErrors[*].field").value(List.class,
						fields -> assertThat(fields).containsExactlyInAnyOrder("title", "bodyMd"));

		assertThat(read(bodyOf(browser.get("/api/scripts/" + id), 200), "$.title")).isEqualTo("피아노");
	}

	@Test
	@DisplayName("고칠 때 빠진 칸은 비우고, 만든 시간은 그대로 두고 고친 시간만 바꾼다")
	void update() {
		TestBrowser browser = signup("me@example.com");
		int id = idOf(bodyOf(browser.post("/api/scripts", """
				{ "title": "피아노", "emoji": "🎹", "bodyMd": "I kept putting it off.", "translationKo": "계속 미뤘어." }
				"""), 201));
		String before = bodyOf(browser.get("/api/scripts/" + id), 200);

		String updated = bodyOf(browser.put("/api/scripts/" + id, """
				{ "title": "치과", "bodyMd": "Stop putting off the dentist." }
				"""), 200);
		String after = bodyOf(browser.get("/api/scripts/" + id), 200);

		for (String script : List.of(updated, after)) {
			assertThat(read(script, "$.title")).isEqualTo("치과");
			assertThat(read(script, "$.emoji")).isNull();
			assertThat(read(script, "$.bodyMd")).isEqualTo("Stop putting off the dentist.");
			assertThat(read(script, "$.translationKo")).isNull();
			assertThat(timeOf(script, "$.createdAt")).isEqualTo(timeOf(before, "$.createdAt"));
			assertThat(timeOf(script, "$.updatedAt")).isAfter(timeOf(before, "$.updatedAt"));
		}
	}

	@Test
	@DisplayName("지문을 열 때마다 최근 본 시간이 바뀌고, 고친 시간은 그대로다")
	void openingLeavesViewedTime() {
		TestBrowser browser = signup("me@example.com");
		int id = createScript(browser, "피아노");
		OffsetDateTime updatedAt = timeInDb("updated_at");
		assertThat(timeInDb("last_viewed_at")).isNull();

		browser.get("/api/scripts/" + id).expectStatus().isOk();
		OffsetDateTime firstViewedAt = timeInDb("last_viewed_at");
		browser.get("/api/scripts/" + id).expectStatus().isOk();

		assertThat(firstViewedAt).isAfter(updatedAt);
		assertThat(timeInDb("last_viewed_at")).isAfter(firstViewedAt);
		assertThat(timeInDb("updated_at")).isEqualTo(updatedAt);
	}

	@Test
	@DisplayName("지문을 지우면 다시 열 수 없고 목록에도 없다")
	void delete() {
		TestBrowser browser = signup("me@example.com");
		int id = createScript(browser, "피아노");
		createScript(browser, "치과");

		browser.delete("/api/scripts/" + id).expectStatus().isNoContent();

		browser.get("/api/scripts/" + id).expectStatus().isNotFound();
		assertThat(titlesOf(bodyOf(browser.get("/api/scripts"), 200))).containsExactly("치과");
	}

	// 목록 넘기기

	@Test
	@DisplayName("최근에 만든 것부터 주고, 마지막 쪽이면 nextCursor가 null이다")
	void pages() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 5; i++) {
			createScript(browser, "지문 " + i);
		}

		String first = bodyOf(browser.get("/api/scripts?limit=2"), 200);
		String second = bodyOf(browser.get("/api/scripts?limit=2&cursor=" + read(first, "$.nextCursor")), 200);
		String third = bodyOf(browser.get("/api/scripts?limit=2&cursor=" + read(second, "$.nextCursor")), 200);

		assertThat(titlesOf(first)).containsExactly("지문 5", "지문 4");
		assertThat(titlesOf(second)).containsExactly("지문 3", "지문 2");
		assertThat(titlesOf(third)).containsExactly("지문 1");
		assertThat(read(third, "$.nextCursor")).isNull();
	}

	@Test
	@DisplayName("마지막 쪽이 꽉 차도 빈 쪽을 한 번 더 부르게 하지 않는다")
	void lastPageIsFull() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 4; i++) {
			createScript(browser, "지문 " + i);
		}

		String first = bodyOf(browser.get("/api/scripts?limit=2"), 200);
		String second = bodyOf(browser.get("/api/scripts?limit=2&cursor=" + read(first, "$.nextCursor")), 200);

		assertThat(titlesOf(second)).containsExactly("지문 2", "지문 1");
		assertThat(read(second, "$.nextCursor")).isNull();
	}

	@Test
	@DisplayName("목록을 넘기는 사이에 지문이 새로 생겨도 다음 쪽이 밀리지 않는다")
	void createdWhilePaging() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 4; i++) {
			createScript(browser, "지문 " + i);
		}

		String first = bodyOf(browser.get("/api/scripts?limit=2"), 200);
		createScript(browser, "방금 만든 지문");
		String second = bodyOf(browser.get("/api/scripts?limit=2&cursor=" + read(first, "$.nextCursor")), 200);

		assertThat(titlesOf(first)).containsExactly("지문 4", "지문 3");
		assertThat(titlesOf(second)).containsExactly("지문 2", "지문 1");
	}

	@Test
	@DisplayName("한 번에 20개를 주고, 100개까지만 부를 수 있다")
	void limit() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 21; i++) {
			createScript(browser, "지문 " + i);
		}

		assertThat(titlesOf(bodyOf(browser.get("/api/scripts"), 200))).hasSize(20);
		assertThat(titlesOf(bodyOf(browser.get("/api/scripts?limit=100"), 200))).hasSize(21);
		for (int limit : List.of(0, 101)) {
			browser.get("/api/scripts?limit=" + limit)
					.expectStatus().isBadRequest()
					.expectBody().jsonPath("$.code").isEqualTo("INVALID_INPUT");
		}
	}

	// 내 데이터

	@Test
	@DisplayName("남의 지문은 없는 지문처럼 404이고, 고치거나 지울 수 없다")
	void scriptOfAnotherUser() {
		int id = createScript(signup("friend@example.com"), "친구 지문");
		TestBrowser me = signup("me@example.com");

		me.get("/api/scripts/" + id)
				.expectStatus().isNotFound()
				.expectBody().jsonPath("$.code").isEqualTo("NOT_FOUND");
		me.put("/api/scripts/" + id, """
				{ "title": "내가 바꾼 제목", "bodyMd": "Hello." }
				""").expectStatus().isNotFound();
		me.delete("/api/scripts/" + id).expectStatus().isNotFound();

		assertThat(jdbc.queryForObject("select title from script", String.class)).isEqualTo("친구 지문");
		assertThat(timeInDb("last_viewed_at")).isNull();
	}

	@Test
	@DisplayName("목록에 남의 지문이 섞이지 않는다")
	void listHasOnlyMine() {
		TestBrowser me = signup("me@example.com");
		TestBrowser friend = signup("friend@example.com");
		createScript(friend, "친구 지문 1");
		createScript(me, "내 지문");
		createScript(friend, "친구 지문 2");

		assertThat(titlesOf(bodyOf(me.get("/api/scripts"), 200))).containsExactly("내 지문");
	}

	private String bodyOf(ResponseSpec response, int expectedStatus) {
		return response.expectStatus().isEqualTo(expectedStatus)
				.expectBody(String.class).returnResult().getResponseBody();
	}

	private Object read(String json, String path) {
		return JsonPath.read(json, path);
	}

	private int createScript(TestBrowser browser, String title) {
		return idOf(bodyOf(browser.post("/api/scripts", """
				{ "title": "%s", "bodyMd": "Hello." }
				""".formatted(title)), 201));
	}

	private int idOf(String script) {
		return (int) read(script, "$.id");
	}

	private Instant timeOf(String script, String path) {
		return Instant.parse((String) read(script, path));
	}

	private List<String> titlesOf(String list) {
		return JsonPath.read(list, "$.items[*].title");
	}

	/** 지문이 하나만 있을 때 쓴다. */
	private OffsetDateTime timeInDb(String column) {
		return jdbc.queryForObject("select " + column + " from script", OffsetDateTime.class);
	}

}
