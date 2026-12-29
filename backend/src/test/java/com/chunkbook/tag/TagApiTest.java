package com.chunkbook.tag;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.stream.IntStream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;

/** docs/test-checklist.md의 "태그" 표를 옮긴 테스트. */
class TagApiTest extends ApiTest {

	// 태그 붙이기

	@Test
	@DisplayName("쓸데없는 공백을 지우고, 빈 이름은 버리고, 같은 이름은 한 번만 붙인다")
	void attach() {
		TestBrowser browser = signup("me@example.com");

		String created = bodyOf(createScript(browser, "피아노 연습", " 피아노 ", "출근  길", " ", "피아노"), 201);
		int id = (int) read(created, "$.id");
		String opened = bodyOf(browser.get("/api/scripts/" + id), 200);
		String list = bodyOf(browser.get("/api/scripts"), 200);

		assertThat(readStrings(created, "$.tags[*].name")).containsExactly("피아노", "출근 길");
		assertThat(readStrings(opened, "$.tags[*].name")).containsExactly("피아노", "출근 길");
		assertThat(readStrings(list, "$.items[0].tagNames")).containsExactly("피아노", "출근 길");
	}

	@Test
	@DisplayName("다른 지문에 같은 이름을 적으면 같은 태그가 붙고, 적은 순서와 상관없이 먼저 만든 태그부터 보인다")
	void sameTagInTwoScripts() {
		TestBrowser browser = signup("me@example.com");

		String a = bodyOf(createScript(browser, "A", "피아노", "취미"), 201);
		String b = bodyOf(createScript(browser, "B", "취미", "피아노"), 201);

		assertThat(readStrings(b, "$.tags[*].name")).containsExactly("피아노", "취미");
		assertThat(readInts(b, "$.tags[*].id")).isEqualTo(readInts(a, "$.tags[*].id"));
		assertThat(readStrings(bodyOf(browser.get("/api/scripts"), 200), "$.items[0].tagNames"))
				.containsExactly("피아노", "취미");
		assertThat(tagsOf(browser)).containsExactly("피아노", "취미");
	}

	@Test
	@DisplayName("대소문자만 다르면 같은 태그이고, 이름은 나중에 적은 것으로 바뀐다")
	void renamedByLaterSpelling() {
		TestBrowser browser = signup("me@example.com");
		int a = createScriptWithTags(browser, "A", "opic");

		createScriptWithTags(browser, "B", "OPIc");

		assertThat(readStrings(bodyOf(browser.get("/api/scripts/" + a), 200), "$.tags[*].name")).containsExactly("OPIc");
		assertThat(tagsOf(browser)).containsExactly("OPIc");
		assertThat(countRows("tag")).isEqualTo(1);
	}

	@Test
	@DisplayName("지문을 고치면 태그도 보낸 목록과 똑같아진다. 그대로 둔 태그는 전과 같은 태그다")
	void changeTags() {
		TestBrowser browser = signup("me@example.com");
		int id = createScriptWithTags(browser, "피아노 연습", "피아노", "취미");
		int hobbyId = tagId(browser, "취미");

		String updated = bodyOf(updateScript(browser, id, "취미", "일"), 200);
		String opened = bodyOf(browser.get("/api/scripts/" + id), 200);

		for (String script : List.of(updated, opened)) {
			assertThat(readStrings(script, "$.tags[*].name")).containsExactly("취미", "일");
			assertThat(read(script, "$.tags[0].id")).isEqualTo(hobbyId);
		}
	}

	@Test
	@DisplayName("tags를 보내지 않고 고치면 태그가 모두 떨어진다")
	void updateWithoutTags() {
		TestBrowser browser = signup("me@example.com");
		int id = createScriptWithTags(browser, "피아노 연습", "피아노", "취미");

		browser.put("/api/scripts/" + id, """
				{ "title": "피아노 연습", "bodyMd": "Hello." }
				""").expectStatus().isOk();

		assertThat(readStrings(bodyOf(browser.get("/api/scripts/" + id), 200), "$.tags[*].name")).isEmpty();
		assertThat(readStrings(bodyOf(browser.get("/api/scripts"), 200), "$.items[0].tagNames")).isEmpty();
	}

	@Test
	@DisplayName("50자짜리 태그와 10개까지는 붙이고, 51자이거나 11개면 400이다")
	void limits() {
		TestBrowser browser = signup("me@example.com");
		String[] nine = IntStream.rangeClosed(1, 9).mapToObj(i -> "태그 " + i).toArray(String[]::new);

		createScript(browser, "A", with(nine, "가".repeat(50))).expectStatus().isCreated();
		createScript(browser, "B", "가".repeat(51)).expectStatus().isBadRequest()
				.expectBody().jsonPath("$.fieldErrors[0].field").isEqualTo("tags[0]");
		createScript(browser, "C", with(nine, "열 번째", "열한 번째")).expectStatus().isBadRequest()
				.expectBody().jsonPath("$.fieldErrors[0].field").isEqualTo("tags");

		assertThat(countRows("script")).isEqualTo(1);
		assertThat(countRows("tag")).isEqualTo(10);
	}

	@Test
	@DisplayName("처음 쓰는 태그를 붙여 지문을 만들면서 동시에 다른 지문을 고쳐도 태그는 하나만 생긴다")
	void saveAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");
		int id = createScriptWithTags(laptop, "노트북");

		for (int i = 1; i <= 10; i++) {
			String tag = "태그 " + i;

			List<Integer> statuses = sendAtOnce(
					() -> createScript(phone, "폰", tag),
					() -> updateScript(laptop, id, tag));

			assertThat(statuses).containsExactly(201, 200);
			assertThat(countRows("tag")).isEqualTo(i);
		}
	}

	// 태그 목록과 거르기

	@Test
	@DisplayName("많이 붙은 태그부터 주고, 같으면 먼저 만든 태그부터 준다")
	void orderByUse() {
		TestBrowser browser = signup("me@example.com");
		createScriptWithTags(browser, "A", "피아노", "취미", "일", "개발");
		createScriptWithTags(browser, "B", "개발", "일");
		createScriptWithTags(browser, "C", "개발", "취미");

		assertThat(tagsOf(browser)).containsExactly("개발", "취미", "일", "피아노");
	}

	@Test
	@DisplayName("아무 지문에도 붙어 있지 않게 된 태그는 목록에서 빠지고, 다시 붙이면 전과 같은 태그다")
	void unusedTag() {
		TestBrowser browser = signup("me@example.com");
		int id = createScriptWithTags(browser, "피아노 연습", "피아노");
		int pianoId = tagId(browser, "피아노");

		updateScript(browser, id).expectStatus().isOk();
		assertThat(tagsOf(browser)).isEmpty();

		updateScript(browser, id, "피아노").expectStatus().isOk();
		assertThat(tagId(browser, "피아노")).isEqualTo(pianoId);

		browser.delete("/api/scripts/" + id).expectStatus().isNoContent();
		assertThat(tagsOf(browser)).isEmpty();

		createScriptWithTags(browser, "피아노 또 연습", "피아노");
		assertThat(tagId(browser, "피아노")).isEqualTo(pianoId);
	}

	@Test
	@DisplayName("태그로 거르면 그 태그가 붙은 지문만 오고, 쪽을 넘겨도 마찬가지다")
	void filter() {
		TestBrowser browser = signup("me@example.com");
		createScriptWithTags(browser, "지문 1", "피아노", "취미");
		createScriptWithTags(browser, "지문 2", "일");
		createScriptWithTags(browser, "지문 3", "피아노");
		createScriptWithTags(browser, "지문 4");
		createScriptWithTags(browser, "지문 5", "피아노");
		String url = "/api/scripts?limit=2&tagId=" + tagId(browser, "피아노");

		String first = bodyOf(browser.get(url), 200);
		String second = bodyOf(browser.get(url + "&cursor=" + read(first, "$.nextCursor")), 200);

		assertThat(readStrings(first, "$.items[*].title")).containsExactly("지문 5", "지문 3");
		assertThat(readStrings(second, "$.items[*].title")).containsExactly("지문 1");
		assertThat(readStrings(second, "$.items[0].tagNames")).containsExactly("피아노", "취미");
		assertThat(read(second, "$.nextCursor")).isNull();
	}

	@Test
	@DisplayName("친구가 같은 이름을 써도 서로 다른 태그이고, 친구의 태그로는 아무것도 나오지 않는다")
	void tagOfAnotherUser() {
		TestBrowser me = signup("me@example.com");
		TestBrowser friend = signup("friend@example.com");
		createScriptWithTags(friend, "친구 지문", "피아노", "여행");
		createScriptWithTags(me, "내 지문", "피아노");

		assertThat(tagsOf(me)).containsExactly("피아노");
		assertThat(tagId(me, "피아노")).isNotEqualTo(tagId(friend, "피아노"));
		assertThat(readStrings(bodyOf(me.get("/api/scripts?tagId=" + tagId(friend, "피아노")), 200), "$.items[*].title"))
				.isEmpty();
	}

	// 표현

	@Test
	@DisplayName("지문에서 저장한 표현에는 그 지문의 태그가 보이고, 지문의 태그를 바꾸면 따라 바뀐다")
	void tagsOfExpression() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScriptWithTags(browser, "피아노 연습", "피아노", "취미");
		int putOff = createExpressionFromScript(browser, "put off", scriptId, "I kept **putting it off**.");
		int rusty = createExpression(browser, "WORD", "rusty");

		assertThat(tagsOfExpression(browser, putOff)).containsExactly("피아노", "취미");
		assertThat(tagsOfExpression(browser, rusty)).isEmpty();

		updateScript(browser, scriptId, "취미", "일").expectStatus().isOk();
		assertThat(tagsOfExpression(browser, putOff)).containsExactly("취미", "일");
	}

	private ResponseSpec createScript(TestBrowser browser, String title, String... tags) {
		return browser.post("/api/scripts", scriptJson(title, tags));
	}

	private int createScriptWithTags(TestBrowser browser, String title, String... tags) {
		return (int) read(bodyOf(createScript(browser, title, tags), 201), "$.id");
	}

	private ResponseSpec updateScript(TestBrowser browser, int id, String... tags) {
		return browser.put("/api/scripts/" + id, scriptJson("고친 제목", tags));
	}

	private String scriptJson(String title, String... tags) {
		String names = tags.length == 0 ? "" : "\"" + String.join("\", \"", tags) + "\"";
		return """
				{ "title": "%s", "tags": [%s], "bodyMd": "Hello." }
				""".formatted(title, names);
	}

	private List<String> tagsOf(TestBrowser browser) {
		return readStrings(bodyOf(browser.get("/api/tags"), 200), "$.items[*].name");
	}

	/** 지문에 붙어 있는 태그의 id. */
	private int tagId(TestBrowser browser, String name) {
		String tags = bodyOf(browser.get("/api/tags"), 200);
		return readInts(tags, "$.items[*].id").get(readStrings(tags, "$.items[*].name").indexOf(name));
	}

	private List<String> tagsOfExpression(TestBrowser browser, int id) {
		return readStrings(bodyOf(browser.get("/api/expressions/" + id), 200), "$.tags[*].name");
	}

	private static String[] with(String[] tags, String... more) {
		return IntStream.range(0, tags.length + more.length)
				.mapToObj(i -> i < tags.length ? tags[i] : more[i - tags.length])
				.toArray(String[]::new);
	}

}
