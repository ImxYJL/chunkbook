package com.chunkbook.memo;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;

/** docs/test-checklist.md의 "메모" 표와 "내 데이터"를 옮긴 테스트. */
class MemoApiTest extends ApiTest {

	private static final String SENTENCE = "I kept putting it off.";

	// 메모

	@Test
	@DisplayName("문장은 한 줄로 바꾸고 내용은 보낸 그대로 저장한다. 지문을 열면 메모가 같이 온다")
	void create() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");

		String created = bodyOf(browser.post("/api/memos", """
				{
				  "scriptId": %d,
				  "sentenceEn": " I kept\\n  putting it off. ",
				  "contentMd": "  - **kept ~ing**\\n    - 계속 ~했다\\n\\n"
				}
				""".formatted(scriptId)), 201);
		String script = openScript(browser, scriptId);

		assertThat(read(created, "$.sentenceEn")).isEqualTo(SENTENCE);
		assertThat(read(created, "$.contentMd")).isEqualTo("  - **kept ~ing**\n    - 계속 ~했다\n\n");
		assertThat(read(script, "$.memos.length()")).isEqualTo(1);
		assertThat(read(script, "$.memos[0]")).isEqualTo(read(created, "$"));
	}

	@Test
	@DisplayName("문장이 없거나 비어 있으면 지문 전체에 단 메모다")
	void withoutSentence() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");

		browser.post("/api/memos", """
				{ "scriptId": %d, "contentMd": "과거 이야기라 과거형이 많다" }
				""".formatted(scriptId)).expectStatus().isCreated();
		createMemo(browser, scriptId, " \\n ", "말하는 사람은 하나다").expectStatus().isCreated();

		assertThat(readStrings(openScript(browser, scriptId), "$.memos[*].sentenceEn")).containsExactly(null, null);
	}

	@Test
	@DisplayName("메모를 고치면 그 메모의 내용만 바뀌고 문장은 그대로다")
	void update() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");
		int first = createMemoOf(browser, scriptId, SENTENCE, "하나");
		createMemoOf(browser, scriptId, SENTENCE, "둘");
		createMemoOf(browser, scriptId, "So yeah.", "셋");

		String updated = bodyOf(browser.put("/api/memos/" + first, """
				{ "sentenceEn": "So yeah.", "contentMd": "- 하나\\n- 하나 더" }
				"""), 200);
		String script = openScript(browser, scriptId);

		assertThat(read(updated, "$.contentMd")).isEqualTo("- 하나\n- 하나 더");
		assertThat(read(updated, "$.sentenceEn")).isEqualTo(SENTENCE);
		assertThat(contentsOf(script)).containsExactly("- 하나\n- 하나 더", "둘", "셋");
		assertThat(readStrings(script, "$.memos[*].sentenceEn")).containsExactly(SENTENCE, SENTENCE, "So yeah.");
	}

	/** 순서를 정해 주지 않으면 DB는 고친 줄을 맨 뒤에 둘 때가 있다. 짧은 메모로는 그런 일이 생기지 않아서 길게 쓴다. */
	@Test
	@DisplayName("메모를 고쳐도 지문을 열면 단 순서대로 온다")
	void orderAfterUpdate() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");
		int first = createMemoOf(browser, scriptId, SENTENCE, "a".repeat(1_900));
		for (String letter : List.of("b", "c", "d")) {
			createMemoOf(browser, scriptId, SENTENCE, letter.repeat(1_900));
		}

		updateMemo(browser, first, "e".repeat(1_900)).expectStatus().isOk();

		assertThat(contentsOf(openScript(browser, scriptId))).extracting(content -> content.substring(0, 1))
				.containsExactly("e", "b", "c", "d");
	}

	@Test
	@DisplayName("내용이 비어 있으면 달 수도, 고칠 수도 없다")
	void blankContent() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");
		int id = createMemoOf(browser, scriptId, SENTENCE, "하나");

		for (String content : List.of("", " \\n ")) {
			assertFieldErrors(createMemo(browser, scriptId, SENTENCE, content), "contentMd");
			assertFieldErrors(updateMemo(browser, id, content), "contentMd");
		}

		assertThat(contentsOf(openScript(browser, scriptId))).containsExactly("하나");
	}

	@Test
	@DisplayName("어느 지문에 다는지 보내지 않으면 400이다")
	void withoutScript() {
		assertFieldErrors(signup("me@example.com").post("/api/memos", """
				{ "contentMd": "하나" }
				"""), "scriptId");
	}

	@Test
	@DisplayName("내용은 5,000자, 문장은 2,000자까지다. 고칠 때도 같다")
	void lengthLimits() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");

		int id = createMemoOf(browser, scriptId, "a".repeat(2_000), "가".repeat(5_000));
		assertFieldErrors(createMemo(browser, scriptId, "a".repeat(2_001), "가".repeat(5_001)),
				"sentenceEn", "contentMd");
		updateMemo(browser, id, "나".repeat(5_000)).expectStatus().isOk();
		assertFieldErrors(updateMemo(browser, id, "다".repeat(5_001)), "contentMd");

		assertThat(contentsOf(openScript(browser, scriptId))).containsExactly("나".repeat(5_000));
	}

	@Test
	@DisplayName("메모를 지우면 그 메모만 없어진다")
	void delete() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");
		int first = createMemoOf(browser, scriptId, SENTENCE, "하나");
		createMemoOf(browser, scriptId, SENTENCE, "둘");

		browser.delete("/api/memos/" + first).expectStatus().isNoContent();

		assertThat(contentsOf(openScript(browser, scriptId))).containsExactly("둘");
		browser.delete("/api/memos/" + first).expectStatus().isNotFound();
	}

	@Test
	@DisplayName("본문을 고쳐서 그 문장이 없어져도 메모는 그대로 남는다")
	void editScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");
		createMemoOf(browser, scriptId, SENTENCE, "하나");

		String edited = bodyOf(browser.put("/api/scripts/" + scriptId, """
				{ "title": "피아노", "bodyMd": "Goodbye." }
				"""), 200);

		for (String script : List.of(edited, openScript(browser, scriptId))) {
			assertThat(readStrings(script, "$.memos[*].sentenceEn")).containsExactly(SENTENCE);
			assertThat(contentsOf(script)).containsExactly("하나");
		}
	}

	@Test
	@DisplayName("지문을 지우면 그 지문의 메모만 같이 지워진다")
	void deleteScript() {
		TestBrowser browser = signup("me@example.com");
		int piano = createScript(browser, "피아노");
		int dentist = createScript(browser, "치과");
		createMemoOf(browser, piano, SENTENCE, "피아노 메모");
		createMemoOf(browser, dentist, null, "치과 메모");

		browser.delete("/api/scripts/" + piano).expectStatus().isNoContent();

		assertThat(contentsOf(openScript(browser, dentist))).containsExactly("치과 메모");
		assertThat(countRows("memo")).isEqualTo(1);
	}

	// 내 데이터

	@Test
	@DisplayName("남의 지문에 메모를 달거나 남의 메모를 고치고 지우면 404이고, 아무것도 바뀌지 않는다")
	void memoOfAnotherUser() {
		TestBrowser friend = signup("friend@example.com");
		int scriptId = createScript(friend, "친구 지문");
		int id = createMemoOf(friend, scriptId, SENTENCE, "친구 메모");
		TestBrowser me = signup("me@example.com");

		createMemo(me, scriptId, SENTENCE, "내가 단 메모").expectStatus().isNotFound();
		updateMemo(me, id, "내가 바꾼 메모").expectStatus().isNotFound();
		me.delete("/api/memos/" + id).expectStatus().isNotFound();

		assertThat(contentsOf(openScript(friend, scriptId))).containsExactly("친구 메모");
	}

	@Test
	@DisplayName("로그인하지 않으면 메모 API는 모두 401이다")
	void loginRequired() {
		TestBrowser browser = openApp();

		createMemo(browser, 1, SENTENCE, "하나").expectStatus().isUnauthorized();
		updateMemo(browser, 1, "하나").expectStatus().isUnauthorized();
		browser.delete("/api/memos/1").expectStatus().isUnauthorized();
	}

	private ResponseSpec createMemo(TestBrowser browser, int scriptId, String sentenceEn, String contentMd) {
		return browser.post("/api/memos", """
				{ "scriptId": %d, "sentenceEn": %s, "contentMd": "%s" }
				""".formatted(scriptId, sentenceEn == null ? null : "\"" + sentenceEn + "\"", contentMd));
	}

	/** 메모를 달고 id를 준다. */
	private int createMemoOf(TestBrowser browser, int scriptId, String sentenceEn, String contentMd) {
		return (int) read(bodyOf(createMemo(browser, scriptId, sentenceEn, contentMd), 201), "$.id");
	}

	private ResponseSpec updateMemo(TestBrowser browser, int id, String contentMd) {
		return browser.put("/api/memos/" + id, """
				{ "contentMd": "%s" }
				""".formatted(contentMd));
	}

	private String openScript(TestBrowser browser, int id) {
		return bodyOf(browser.get("/api/scripts/" + id), 200);
	}

	private List<String> contentsOf(String script) {
		return readStrings(script, "$.memos[*].contentMd");
	}

	private void assertFieldErrors(ResponseSpec response, String... fields) {
		assertThat(readStrings(bodyOf(response, 400), "$.fieldErrors[*].field")).containsExactlyInAnyOrder(fields);
	}

}
