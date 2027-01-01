package com.chunkbook.expression;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;

/** docs/test-checklist.md의 "표현 저장과 고치기", "표현 합치기", "별 고치기" 표와 "내 데이터"를 옮긴 테스트. */
class ExpressionApiTest extends ApiTest {

	// 표현 저장과 고치기

	@Test
	@DisplayName("공백을 정리해서 저장하고, 새 표현은 레벨 1에 별 0개이고 바로 복습할 수 있다")
	void save() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");

		String saved = bodyOf(browser.post("/api/expressions", """
				{
				  "type": "PHRASAL_VERB",
				  "phrasalKind": "IDIOMATIC",
				  "textEn": " put\\n  off ",
				  "meaningKo": " 미루다 ",
				  "scriptId": %d,
				  "sourceEn": "\\nI kept **putting it off**. ",
				  "sourceKo": " 계속 미뤘어. ",
				  "examples": [{ "en": " Stop **putting off** the dentist. ", "ko": " 치과 그만 미뤄. " }]
				}
				""".formatted(scriptId)), 201);
		String opened = bodyOf(browser.get("/api/expressions/" + read(saved, "$.expression.id")), 200);

		assertThat(read(saved, "$.merged")).isEqualTo(false);
		assertThat(read(opened, "$.type")).isEqualTo("PHRASAL_VERB");
		assertThat(read(opened, "$.phrasalKind")).isEqualTo("IDIOMATIC");
		assertThat(read(opened, "$.textEn")).isEqualTo("put off");
		assertThat(read(opened, "$.meaningKo")).isEqualTo("미루다");
		assertThat(read(opened, "$.sourceEn")).isEqualTo("I kept **putting it off**.");
		assertThat(read(opened, "$.sourceKo")).isEqualTo("계속 미뤘어.");
		assertThat(read(opened, "$.script.id")).isEqualTo(scriptId);
		assertThat(read(opened, "$.script.title")).isEqualTo("피아노");
		assertThat(examplesOf(opened)).containsExactly("Stop **putting off** the dentist.");
		assertThat(read(opened, "$.examples[0].ko")).isEqualTo("치과 그만 미뤄.");
		assertThat(read(opened, "$.level")).isEqualTo(1);
		assertThat(read(opened, "$.checkCount")).isEqualTo(0);
		assertThat(readTime(opened, "$.nextReviewAt")).isBeforeOrEqualTo(Instant.now());

		// 저장 응답의 expression도 상세와 같은 모양이다
		assertThat(read(saved, "$.expression.script.title")).isEqualTo("피아노");
		assertThat(readInts(saved, "$.expression.examples[*].id")).isEqualTo(readInts(opened, "$.examples[*].id"));
	}

	@Test
	@DisplayName("꼭 필요한 칸이 비어 있으면 칸마다 에러를 알려 준다")
	void requiredFields() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		String json = """
				{ "type": null, "textEn": " \\n ", "meaningKo": "", "sourceEn": "Hello." }
				""";

		assertThat(invalidFieldsOf(browser.post("/api/expressions", json)))
				.containsExactlyInAnyOrder("type", "textEn", "meaningKo");
		assertThat(invalidFieldsOf(browser.put("/api/expressions/" + id, json)))
				.containsExactlyInAnyOrder("type", "textEn", "meaningKo", "importance", "checkCount");

		assertThat(countRows("expression")).isEqualTo(1);
	}

	@Test
	@DisplayName("중요도를 고르지 않으면 보통이고, 고른 중요도는 단어장 목록에도 나온다")
	void importance() {
		TestBrowser browser = signup("me@example.com");
		int normal = idOf(bodyOf(browser.post("/api/expressions", importanceJson("rusty", null)), 201));
		int essential = idOf(bodyOf(browser.post("/api/expressions", importanceJson("put off", 3)), 201));

		assertThat(read(open(browser, normal), "$.importance")).isEqualTo(1);
		assertThat(read(open(browser, essential), "$.importance")).isEqualTo(3);
		assertThat(readInts(bodyOf(browser.get("/api/expressions"), 200), "$.items[*].importance")).containsExactly(3, 1);
	}

	@Test
	@DisplayName("고칠 때는 중요도를 내릴 수도 있다")
	void lowerImportance() {
		TestBrowser browser = signup("me@example.com");
		int id = idOf(bodyOf(browser.post("/api/expressions", importanceJson("put off", 3)), 201));

		browser.put("/api/expressions/" + id, importanceJson("put off", 2)).expectStatus().isOk();

		assertThat(read(open(browser, id), "$.importance")).isEqualTo(2);
	}

	@Test
	@DisplayName("중요도는 1부터 3까지다")
	void importanceLimits() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");

		for (int importance : List.of(0, 4)) {
			String json = importanceJson("rusty", importance);
			assertThat(invalidFieldsOf(browser.post("/api/expressions", json))).containsExactly("importance");
			assertThat(invalidFieldsOf(browser.put("/api/expressions/" + id, json))).containsExactly("importance");
		}
	}

	@Test
	@DisplayName("목록 안에 null이 섞여 있으면 서버 오류가 아니라 400이다")
	void nullInList() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		String json = """
				{ "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "importance": 1, "checkCount": 0, "examples": [null] }
				""";

		browser.post("/api/expressions", json).expectStatus().isBadRequest();
		browser.put("/api/expressions/" + id, json).expectStatus().isBadRequest();
		browser.post("/api/expressions/checks", """
				{ "expressionIds": [null] }
				""").expectStatus().isBadRequest();
	}

	@Test
	@DisplayName("영어 문장이 하나도 없으면 저장할 수 없다")
	void sentenceRequired() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");

		assertThat(invalidFieldsOf(browser.post("/api/expressions", """
				{ "type": "CHUNK", "textEn": "get the hang of", "meaningKo": "감을 잡다", "examples": [] }
				"""))).containsExactly("examples");
		assertThat(invalidFieldsOf(browser.put("/api/expressions/" + id, """
				{ "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "importance": 1, "checkCount": 0, "examples": [] }
				"""))).containsExactly("examples");

		assertThat(countRows("expression")).isEqualTo(1);
		assertThat(countRows("example")).isEqualTo(1);
	}

	@Test
	@DisplayName("지문에서 저장할 때는 출처 문장이 꼭 있어야 한다")
	void sourceRequiredWithScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");

		assertThat(invalidFieldsOf(browser.post("/api/expressions", """
				{
				  "type": "CHUNK", "textEn": "get the hang of", "meaningKo": "감을 잡다", "scriptId": %d,
				  "examples": [{ "en": "I just need to **get the hang of** it." }]
				}
				""".formatted(scriptId)))).containsExactly("sourceEn");

		assertThat(countRows("expression")).isZero();
	}

	@Test
	@DisplayName("구동사가 아니면 구동사 종류를 고를 수 없다")
	void phrasalKindOnlyForPhrasalVerb() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		String json = """
				{
				  "type": "CHUNK", "phrasalKind": "IDIOMATIC", "textEn": "get the hang of", "meaningKo": "감을 잡다",
				  "importance": 1, "checkCount": 0, "examples": [{ "en": "I just need to **get the hang of** it." }]
				}
				""";

		assertThat(invalidFieldsOf(browser.post("/api/expressions", json))).containsExactly("phrasalKind");
		assertThat(invalidFieldsOf(browser.put("/api/expressions/" + id, json))).containsExactly("phrasalKind");

		assertThat(countRows("expression")).isEqualTo(1);
		assertThat(read(open(browser, id), "$.type")).isEqualTo("PHRASAL_VERB");
	}

	@Test
	@DisplayName("길이와 개수 제한에 딱 맞으면 저장하고, 하나라도 넘으면 400이다")
	void limits() {
		TestBrowser browser = signup("me@example.com");
		String json = """
				{
				  "type": "SENTENCE", "textEn": "%s", "meaningKo": "%s", "sourceEn": "%s", "sourceKo": "%s",
				  "importance": 1, "checkCount": %d, "examples": [{ "en": "%s", "ko": "%s" }, %s]
				}
				""";
		String fits = json.formatted("a".repeat(500), "가".repeat(500), "a".repeat(2_000), "가".repeat(2_000),
				999, "b".repeat(2_000), "나".repeat(2_000), numberedExamples(19));
		String tooLong = json.formatted("a".repeat(501), "가".repeat(501), "a".repeat(2_001), "가".repeat(2_001),
				1_000, "b".repeat(2_001), "나".repeat(2_001), numberedExamples(20));

		int id = idOf(bodyOf(browser.post("/api/expressions", fits), 201));
		List<Integer> exampleIds = readInts(open(browser, id), "$.examples[*].id");
		assertThat(exampleIds).hasSize(20);
		browser.put("/api/expressions/" + id, fits).expectStatus().isOk();
		assertThat(read(open(browser, id), "$.checkCount")).isEqualTo(999);

		assertThat(invalidFieldsOf(browser.post("/api/expressions", tooLong))).containsExactlyInAnyOrder(
				"textEn", "meaningKo", "sourceEn", "sourceKo", "examples", "examples[0].en", "examples[0].ko");
		assertThat(invalidFieldsOf(browser.put("/api/expressions/" + id, tooLong))).containsExactlyInAnyOrder(
				"textEn", "meaningKo", "sourceEn", "sourceKo", "checkCount", "examples", "examples[0].en", "examples[0].ko");
		assertThat(invalidFieldsOf(browser.put("/api/expressions/" + id, """
				{
				  "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "sourceEn": "Hello.",
				  "importance": 1, "checkCount": -1
				}
				"""))).containsExactly("checkCount");
	}

	@Test
	@DisplayName("보낸 예문 목록대로 고치고, 지우고, 더한다")
	void updateExamples() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "First.", "Second.", "Third.");
		List<Integer> exampleIds = readInts(open(browser, id), "$.examples[*].id");

		String updated = bodyOf(browser.put("/api/expressions/" + id, """
				{
				  "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "importance": 1, "checkCount": 0,
				  "examples": [
				    { "id": %d, "en": "First, edited.", "ko": "첫째" },
				    { "id": %d, "en": "Third." },
				    { "id": null, "en": "Fourth." }
				  ]
				}
				""".formatted(exampleIds.get(0), exampleIds.get(2))), 200);

		for (String expression : List.of(updated, open(browser, id))) {
			assertThat(examplesOf(expression)).containsExactly("First, edited.", "Third.", "Fourth.");
			assertThat(read(expression, "$.examples[0].id")).isEqualTo(exampleIds.get(0));
			assertThat(read(expression, "$.examples[0].ko")).isEqualTo("첫째");
			assertThat(read(expression, "$.examples[1].id")).isEqualTo(exampleIds.get(2));
			assertThat(read(expression, "$.examples[2].id")).isNotNull();
		}
	}

	@Test
	@DisplayName("첫째 예문을 고쳐도 예문은 처음에 넣은 순서대로 온다")
	void orderOfExamples() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off",
				longTextOf("a"), longTextOf("b"), longTextOf("c"), longTextOf("d"));
		List<Integer> exampleIds = readInts(open(browser, id), "$.examples[*].id");

		browser.put("/api/expressions/" + id, """
				{
				  "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "importance": 1, "checkCount": 0,
				  "examples": [
				    { "id": %d, "en": "%s" }, { "id": %d, "en": "%s" }, { "id": %d, "en": "%s" }, { "id": %d, "en": "%s" }
				  ]
				}
				""".formatted(exampleIds.get(0), longTextOf("e"), exampleIds.get(1), longTextOf("b"),
				exampleIds.get(2), longTextOf("c"), exampleIds.get(3), longTextOf("d"))).expectStatus().isOk();

		assertThat(examplesOf(open(browser, id)))
				.containsExactly(longTextOf("e"), longTextOf("b"), longTextOf("c"), longTextOf("d"));
	}

	@Test
	@DisplayName("다른 표현의 예문 id로는 고칠 수 없다")
	void exampleOfAnotherExpression() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		int otherId = saveWithExample(browser, "rusty", "My left hand is still **rusty**.");
		String before = open(browser, id);
		String otherBefore = open(browser, otherId);

		browser.put("/api/expressions/" + id, """
				{
				  "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "바꾼 뜻", "importance": 1, "checkCount": 0,
				  "examples": [{ "id": %s, "en": "Stolen." }]
				}
				""".formatted(read(otherBefore, "$.examples[0].id"))).expectStatus().isNotFound();

		assertThat(open(browser, id)).isEqualTo(before);
		assertThat(open(browser, otherId)).isEqualTo(otherBefore);
	}

	@Test
	@DisplayName("영어를 내 다른 표현과 대소문자만 다르게 고치면 409다")
	void updateToDuplicated() {
		TestBrowser browser = signup("me@example.com");
		saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		int id = saveWithExample(browser, "postpone", "They **postponed** the meeting.");
		String before = open(browser, id);

		browser.put("/api/expressions/" + id, updateJson("PUT\\n Off", "미루다"))
				.expectStatus().isEqualTo(409)
				.expectBody().jsonPath("$.code").isEqualTo("EXPRESSION_DUPLICATED");

		assertThat(open(browser, id)).isEqualTo(before);
	}

	@Test
	@DisplayName("자기 영어의 대소문자만 바꾸는 것은 된다")
	void updateOwnCase() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");

		browser.put("/api/expressions/" + id, updateJson("Put Off", "미루다")).expectStatus().isOk();

		assertThat(read(open(browser, id), "$.textEn")).isEqualTo("Put Off");
	}

	@Test
	@DisplayName("표현 두 개를 동시에 같은 영어로 고치면 하나만 되고 나머지는 409다")
	void updateToSameTextAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");

		for (int i = 1; i <= 10; i++) {
			int first = saveWithExample(phone, "first " + i, "Hello.");
			int second = saveWithExample(phone, "second " + i, "Hello.");
			String json = updateJson("same " + i, "뜻");

			List<Integer> statuses = sendAtOnce(
					() -> phone.put("/api/expressions/" + first, json),
					() -> laptop.put("/api/expressions/" + second, json));

			assertThat(statuses).containsExactlyInAnyOrder(200, 409);
		}
	}

	@Test
	@DisplayName("출처 문장은 고칠 수는 있지만 비울 수 없다")
	void sourceCannotBeEmptied() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");
		int id = idOf(bodyOf(saveFromScript(browser, "put off", scriptId, "I kept **putting it off**."), 201));
		String json = """
				{
				  "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "importance": 1, "checkCount": 0,
				  "sourceEn": "%s", "examples": [{ "en": "Stop **putting off** the dentist." }]
				}
				""";

		assertThat(invalidFieldsOf(browser.put("/api/expressions/" + id, json.formatted(" ")))).containsExactly("sourceEn");
		assertThat(read(open(browser, id), "$.sourceEn")).isEqualTo("I kept **putting it off**.");

		browser.put("/api/expressions/" + id, json.formatted("I **put it off** again.")).expectStatus().isOk();
		assertThat(read(open(browser, id), "$.sourceEn")).isEqualTo("I **put it off** again.");
		assertThat(read(open(browser, id), "$.script.id")).isEqualTo(scriptId);
	}

	@Test
	@DisplayName("뜻을 고쳐도 레벨과 다음 복습은 그대로다")
	void updateKeepsReviewSchedule() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		setReviewState(3, 0, "2027-01-06T15:00:00Z");

		String updated = bodyOf(browser.put("/api/expressions/" + id, updateJson("put off", "연기하다")), 200);

		for (String expression : List.of(updated, open(browser, id))) {
			assertThat(read(expression, "$.meaningKo")).isEqualTo("연기하다");
			assertThat(read(expression, "$.level")).isEqualTo(3);
			assertThat(read(expression, "$.nextReviewAt")).isEqualTo("2027-01-06T15:00:00Z");
		}
	}

	@Test
	@DisplayName("표현을 지우면 예문은 같이 지워지고 복습 기록은 남는다")
	void delete() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		answerUnknown(browser, id);

		browser.delete("/api/expressions/" + id).expectStatus().isNoContent();

		browser.get("/api/expressions/" + id).expectStatus().isNotFound();
		assertThat(countRows("example")).isZero();
		assertThat(countRows("review_log where expression_id is null")).isEqualTo(1);
	}

	@Test
	@DisplayName("같은 표현을 동시에 두 번 지우면 하나는 204, 하나는 404다")
	void deleteTwiceAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");

		for (int i = 1; i <= 10; i++) {
			int id = saveWithExample(phone, "expression " + i, "Hello.");

			List<Integer> statuses = sendAtOnce(
					() -> phone.delete("/api/expressions/" + id),
					() -> laptop.delete("/api/expressions/" + id));

			assertThat(statuses).containsExactlyInAnyOrder(204, 404);
		}
	}

	// 표현 합치기: 지문 A에서 저장한 put off가 있고, 지금 레벨 3에 별이 2개, 중요도는 중요(2)다

	private static final String SENTENCE_A = "I kept **putting it off** because work was crazy.";
	private static final String SENTENCE_B = "Stop **putting off** the dentist.";

	@Test
	@DisplayName("지문 B에서 또 저장하면 하나로 합쳐지고, 두 지문에 모두 나온다")
	void mergeFromAnotherScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		int id = savePutOffFrom(browser, scriptA);

		String merged = bodyOf(browser.post("/api/expressions", """
				{
				  "type": "CHUNK", "textEn": "Put Off", "meaningKo": "연기하다", "scriptId": %d,
				  "sourceEn": "%s", "sourceKo": "치과 그만 미뤄."
				}
				""".formatted(scriptB, SENTENCE_B)), 200);

		assertThat(read(merged, "$.merged")).isEqualTo(true);
		assertThat(idOf(merged)).isEqualTo(id);
		assertThat(countRows("expression")).isEqualTo(1);

		String expression = open(browser, id);
		assertThat(read(expression, "$.type")).isEqualTo("PHRASAL_VERB");
		assertThat(read(expression, "$.textEn")).isEqualTo("put off");
		assertThat(read(expression, "$.meaningKo")).isEqualTo("미루다");
		assertThat(read(expression, "$.level")).isEqualTo(3);
		assertThat(read(expression, "$.checkCount")).isEqualTo(2);
		assertThat(read(expression, "$.nextReviewAt")).isEqualTo("2027-01-06T15:00:00Z");
		assertThat(read(expression, "$.sourceEn")).isEqualTo(SENTENCE_A);
		assertThat(read(expression, "$.script.id")).isEqualTo(scriptA);
		assertThat(examplesOf(expression)).containsExactly(SENTENCE_B);
		assertThat(read(expression, "$.examples[0].ko")).isEqualTo("치과 그만 미뤄.");
		assertThat(read(merged, "$.expression.examples[0].id")).isEqualTo(read(expression, "$.examples[0].id"));

		assertThat(sentencesIn(browser, scriptA)).containsExactly(SENTENCE_A);
		assertThat(sentencesIn(browser, scriptB)).containsExactly(SENTENCE_B);
	}

	@Test
	@DisplayName("또 저장할 때 중요도를 더 높게 고르면 올라가고, 고르지 않으면 내려가지 않는다")
	void mergeRaisesImportance() {
		TestBrowser browser = signup("me@example.com");
		int id = savePutOffFrom(browser, createScript(browser, "피아노"));

		browser.post("/api/expressions", importanceJson("put off", null)).expectStatus().isOk();
		assertThat(read(open(browser, id), "$.importance")).isEqualTo(2);

		browser.post("/api/expressions", importanceJson("put off", 3)).expectStatus().isOk();
		assertThat(read(open(browser, id), "$.importance")).isEqualTo(3);
	}

	@Test
	@DisplayName("단어 사이에 줄바꿈이나 특수 공백이 끼어 있어도 같은 표현이다")
	void mergeIgnoresSpacesInside() {
		TestBrowser browser = signup("me@example.com");
		int script = createScript(browser, "피아노");
		savePutOffFrom(browser, script);

		saveFromScript(browser, "put\\n off", script, SENTENCE_B).expectStatus().isOk();
		saveFromScript(browser, "\\u00a0put\\u00a0off", script, SENTENCE_B).expectStatus().isOk();

		assertThat(countRows("expression")).isEqualTo(1);
	}

	@Test
	@DisplayName("같은 지문에서 같은 문장을 또 저장해도 예문이 늘지 않는다")
	void mergeSameSentence() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		int id = savePutOffFrom(browser, scriptA);
		saveFromScript(browser, "put off", scriptB, SENTENCE_B).expectStatus().isOk();

		saveFromScript(browser, "put off", scriptA, SENTENCE_A).expectStatus().isOk();
		saveFromScript(browser, "put off", scriptA, "I **kept putting** it off\\nbecause work was crazy.").expectStatus().isOk();
		saveFromScript(browser, "put off", scriptB, "Stop putting off\\n  the dentist.").expectStatus().isOk();

		assertThat(examplesOf(open(browser, id))).containsExactly(SENTENCE_B);
	}

	@Test
	@DisplayName("지문을 지우고 다시 만들어 같은 문장을 저장하면, 남아 있던 문장이 새 지문에 연결된다")
	void mergeAfterRecreatingScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		int id = savePutOffFrom(browser, scriptA);
		saveFromScript(browser, "put off", scriptB, SENTENCE_B).expectStatus().isOk();
		browser.delete("/api/scripts/" + scriptA).expectStatus().isNoContent();
		browser.delete("/api/scripts/" + scriptB).expectStatus().isNoContent();

		int newScriptA = createScript(browser, "피아노 2");
		int newScriptB = createScript(browser, "치과 2");
		saveFromScript(browser, "put off", newScriptA, SENTENCE_A).expectStatus().isOk();
		saveFromScript(browser, "put off", newScriptB, SENTENCE_B).expectStatus().isOk();

		String expression = open(browser, id);
		assertThat(read(expression, "$.script.id")).isEqualTo(newScriptA);
		assertThat(examplesOf(expression)).containsExactly(SENTENCE_B);
		assertThat(sentencesIn(browser, newScriptA)).containsExactly(SENTENCE_A);
		assertThat(sentencesIn(browser, newScriptB)).containsExactly(SENTENCE_B);
	}

	@Test
	@DisplayName("똑같은 문장이 다른 지문에도 있으면, 거기서 저장했을 때 그 지문에도 나온다")
	void mergeSameSentenceInOtherScripts() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "피아노 두 번째 버전");
		int scriptC = createScript(browser, "피아노 세 번째 버전");
		int id = savePutOffFrom(browser, scriptA);

		saveFromScript(browser, "put off", scriptB, SENTENCE_A).expectStatus().isOk();
		saveFromScript(browser, "put off", scriptC, SENTENCE_A).expectStatus().isOk();

		assertThat(examplesOf(open(browser, id))).containsExactly(SENTENCE_A, SENTENCE_A);
		for (int script : List.of(scriptA, scriptB, scriptC)) {
			assertThat(sentencesIn(browser, script)).containsExactly(SENTENCE_A);
		}
	}

	@Test
	@DisplayName("지문 없이 보낸 문장이 출처나 예문에 이미 있으면 예문이 늘지 않는다")
	void mergeSameSentenceWithoutScript() {
		TestBrowser browser = signup("me@example.com");
		int id = savePutOffFrom(browser, createScript(browser, "피아노"));
		saveFromScript(browser, "put off", createScript(browser, "치과"), SENTENCE_B).expectStatus().isOk();

		browser.post("/api/expressions", """
				{ "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "examples": %s }
				""".formatted(examplesJson(SENTENCE_A, SENTENCE_B, "Don't **put it off**."))).expectStatus().isOk();

		assertThat(examplesOf(open(browser, id))).containsExactly(SENTENCE_B, "Don't **put it off**.");
	}

	@Test
	@DisplayName("예문은 20개까지만 쌓인다")
	void mergeStopsAtTwentyExamples() {
		TestBrowser browser = signup("me@example.com");
		int script = createScript(browser, "피아노");
		int id = savePutOffFrom(browser, script);

		for (int i = 1; i <= 21; i++) {
			saveFromScript(browser, "put off", script, "Sentence " + i).expectStatus().isOk();
		}

		assertThat(examplesOf(open(browser, id))).hasSize(20).contains("Sentence 20").doesNotContain("Sentence 21");
	}

	@Test
	@DisplayName("같은 문장을 동시에 두 번 저장해도 예문은 하나만 늘어난다")
	void mergeTwiceAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");
		int scriptA = createScript(phone, "피아노");
		int scriptB = createScript(phone, "치과");

		// 겹치는 순간이 매번 생기지는 않아서 열 번 해 본다
		for (int i = 1; i <= 10; i++) {
			String textEn = "expression " + i;
			int id = idOf(bodyOf(saveFromScript(phone, textEn, scriptA, SENTENCE_A), 201));

			List<Integer> statuses = sendAtOnce(
					() -> saveFromScript(phone, textEn, scriptB, SENTENCE_B),
					() -> saveFromScript(laptop, textEn, scriptB, SENTENCE_B));

			assertThat(statuses).containsExactly(200, 200);
			assertThat(examplesOf(open(phone, id))).containsExactly(SENTENCE_B);
		}
	}

	@Test
	@DisplayName("다른 유저의 같은 표현과는 합쳐지지 않는다")
	void otherUsersAreNotMerged() {
		TestBrowser me = signup("me@example.com");
		TestBrowser friend = signup("friend@example.com");
		int id = savePutOffFrom(me, createScript(me, "피아노"));

		int friendId = idOf(bodyOf(saveFromScript(friend, "put off", createScript(friend, "치과"), SENTENCE_B), 201));

		assertThat(friendId).isNotEqualTo(id);
		assertThat(examplesOf(open(me, id))).isEmpty();
	}

	@Test
	@DisplayName("예문만 있던 표현을 지문에서 또 저장하면 그 문장이 출처가 된다")
	void sourceFillsWhenMissing() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithExample(browser, "put off", SENTENCE_B);
		int script = createScript(browser, "피아노");

		saveFromScript(browser, "put off", script, SENTENCE_A).expectStatus().isOk();

		String expression = open(browser, id);
		assertThat(read(expression, "$.sourceEn")).isEqualTo(SENTENCE_A);
		assertThat(read(expression, "$.script.id")).isEqualTo(script);
		assertThat(examplesOf(expression)).containsExactly(SENTENCE_B);
	}

	@Test
	@DisplayName("새 표현을 동시에 두 번 저장하면 하나만 생기고 둘 다 성공한다")
	void saveTwiceAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");
		int script = createScript(phone, "피아노");

		for (int i = 1; i <= 10; i++) {
			String textEn = "expression " + i;

			List<Integer> statuses = sendAtOnce(
					() -> saveFromScript(phone, textEn, script, SENTENCE_A),
					() -> saveFromScript(laptop, textEn, script, SENTENCE_A));

			assertThat(statuses).containsExactlyInAnyOrder(201, 200);
			assertThat(countRows("expression")).isEqualTo(i);
		}
		assertThat(countRows("example")).isZero();
	}

	// 별 고치기: 별이 3개다. 2개는 단어장 별 체크로, 1개는 플래시카드 모르겠다로 붙었다

	@Test
	@DisplayName("별을 하나 줄이면 최근 별 체크 기록 한 줄만 지워진다")
	void removeOneStar() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithThreeStars(browser);
		int firstCheckLog = jdbc.queryForObject("select min(id) from review_log where source = 'CHECK'", Integer.class);

		changeStars(browser, id, 2);

		assertThat(jdbc.queryForList("select id from review_log where source = 'CHECK'", Integer.class))
				.containsExactly(firstCheckLog);
		assertThat(countRows("review_log where source = 'FLASHCARD'")).isEqualTo(1);
	}

	@Test
	@DisplayName("별을 모두 지워도 플래시카드 기록은 남는다")
	void removeAllStars() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithThreeStars(browser);

		changeStars(browser, id, 0);

		assertThat(countRows("review_log where source = 'CHECK'")).isZero();
		assertThat(countRows("review_log where source = 'FLASHCARD'")).isEqualTo(1);
	}

	@Test
	@DisplayName("별을 늘리면 늘어난 만큼 별 체크 기록이 생긴다")
	void addStars() {
		TestBrowser browser = signup("me@example.com");
		int id = saveWithThreeStars(browser);

		changeStars(browser, id, 5);

		assertThat(countRows("review_log where source = 'CHECK' and result = 'UNKNOWN' and expression_id = " + id)).isEqualTo(4);
		assertThat(countRows("review_log where source = 'FLASHCARD'")).isEqualTo(1);
	}

	// 내 데이터

	@Test
	@DisplayName("남의 표현은 없는 표현처럼 404이고, 고치거나 지울 수 없다")
	void expressionOfAnotherUser() {
		TestBrowser friend = signup("friend@example.com");
		int id = saveWithExample(friend, "put off", "Stop **putting off** the dentist.");
		String before = open(friend, id);
		TestBrowser me = signup("me@example.com");

		me.get("/api/expressions/" + id)
				.expectStatus().isNotFound()
				.expectBody().jsonPath("$.code").isEqualTo("NOT_FOUND");
		me.put("/api/expressions/" + id, updateJson("put off", "내가 바꾼 뜻")).expectStatus().isNotFound();
		me.delete("/api/expressions/" + id).expectStatus().isNotFound();

		assertThat(open(friend, id)).isEqualTo(before);
	}

	@Test
	@DisplayName("남의 지문에는 표현을 저장할 수 없다")
	void saveToScriptOfAnotherUser() {
		TestBrowser friend = signup("friend@example.com");
		int friendScript = createScript(friend, "친구 지문");

		saveFromScript(signup("me@example.com"), "put off", friendScript, SENTENCE_A).expectStatus().isNotFound();

		assertThat(countRows("expression")).isZero();
	}

	@Test
	@DisplayName("로그인하지 않으면 표현 API는 모두 401이다")
	void loginRequired() {
		TestBrowser stranger = openApp();

		stranger.get("/api/expressions").expectStatus().isUnauthorized();
		stranger.get("/api/expressions/1").expectStatus().isUnauthorized();
		stranger.post("/api/expressions", "{}").expectStatus().isUnauthorized();
		stranger.post("/api/expressions/bulk", "{}").expectStatus().isUnauthorized();
		stranger.post("/api/expressions/checks", "{}").expectStatus().isUnauthorized();
		stranger.put("/api/expressions/1", "{}").expectStatus().isUnauthorized();
		stranger.delete("/api/expressions/1").expectStatus().isUnauthorized();
	}

	/** 지문에서 구동사 하나를 골라 저장한다. */
	private ResponseSpec saveFromScript(TestBrowser browser, String textEn, int scriptId, String sentence) {
		return browser.post("/api/expressions", """
				{ "type": "PHRASAL_VERB", "textEn": "%s", "meaningKo": "미루다", "scriptId": %d, "sourceEn": "%s" }
				""".formatted(textEn, scriptId, sentence));
	}

	/** 지문 없이 예문만 써서 저장하고 id를 준다. */
	private int saveWithExample(TestBrowser browser, String textEn, String... sentences) {
		return idOf(bodyOf(browser.post("/api/expressions", """
				{ "type": "PHRASAL_VERB", "textEn": "%s", "meaningKo": "미루다", "examples": %s }
				""".formatted(textEn, examplesJson(sentences))), 201));
	}

	/** "표현 합치기" 표의 시작 상태를 만들고 id를 준다. */
	private int savePutOffFrom(TestBrowser browser, int scriptId) {
		int id = idOf(bodyOf(saveFromScript(browser, "put off", scriptId, SENTENCE_A), 201));
		setReviewState(3, 2, "2027-01-06T15:00:00Z");
		jdbc.update("update expression set importance = 2");
		return id;
	}

	/** "별 고치기" 표의 시작 상태를 만들고 id를 준다. */
	private int saveWithThreeStars(TestBrowser browser) {
		int id = saveWithExample(browser, "put off", "Stop **putting off** the dentist.");
		String json = """
				{ "expressionIds": [%d] }
				""".formatted(id);
		browser.post("/api/expressions/checks", json).expectStatus().isOk();
		browser.post("/api/expressions/checks", json).expectStatus().isOk();
		answerUnknown(browser, id);
		return id;
	}

	private void changeStars(TestBrowser browser, int id, int checkCount) {
		String expression = open(browser, id);
		assertThat(read(expression, "$.checkCount")).isEqualTo(3);

		String updated = bodyOf(browser.put("/api/expressions/" + id, """
				{
				  "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "importance": 1, "checkCount": %d,
				  "examples": [{ "id": %s, "en": "Stop **putting off** the dentist." }]
				}
				""".formatted(checkCount, read(expression, "$.examples[0].id"))), 200);

		assertThat(read(updated, "$.checkCount")).isEqualTo(checkCount);
	}

	/** 플래시카드에서 모르겠다를 누른다. */
	private void answerUnknown(TestBrowser browser, int id) {
		browser.post("/api/reviews", """
				{ "expressionId": %d, "result": "UNKNOWN" }
				""".formatted(id)).expectStatus().isOk();
	}

	/** 표현이 하나만 있을 때 쓴다. 플래시카드로 레벨 3이 되려면 며칠이 걸려서 DB를 직접 고친다. */
	private void setReviewState(int level, int checkCount, String nextReviewAt) {
		int rows = jdbc.update("update expression set level = ?, check_count = ?, next_review_at = ?",
				level, checkCount, Timestamp.from(Instant.parse(nextReviewAt)));
		assertThat(rows).isEqualTo(1);
	}

	/** 저장과 고치기에 모두 쓸 수 있는 요청. 중요도가 null이면 고르지 않은 것이다. */
	private String importanceJson(String textEn, Integer importance) {
		return """
				{
				  "type": "PHRASAL_VERB", "textEn": "%s", "meaningKo": "미루다", "importance": %s, "checkCount": 0,
				  "examples": [{ "en": "Hello." }]
				}
				""".formatted(textEn, importance);
	}

	private String updateJson(String textEn, String meaningKo) {
		return """
				{
				  "type": "PHRASAL_VERB", "textEn": "%s", "meaningKo": "%s", "importance": 1, "checkCount": 0,
				  "examples": [{ "en": "Hello." }]
				}
				""".formatted(textEn, meaningKo);
	}

	private String examplesJson(String... sentences) {
		return List.of(sentences).stream()
				.map(sentence -> "{ \"en\": \"" + sentence + "\" }")
				.collect(Collectors.joining(", ", "[", "]"));
	}

	private String numberedExamples(int count) {
		return IntStream.rangeClosed(1, count)
				.mapToObj(i -> "{ \"en\": \"Sentence " + i + "\" }")
				.collect(Collectors.joining(", "));
	}

	private String open(TestBrowser browser, int id) {
		return bodyOf(browser.get("/api/expressions/" + id), 200);
	}

	private int idOf(String savedExpression) {
		return (int) read(savedExpression, "$.expression.id");
	}

	private List<String> examplesOf(String expression) {
		return readStrings(expression, "$.examples[*].en");
	}

	/** 지문 화면에 표시되는 문장들. */
	private List<String> sentencesIn(TestBrowser browser, int scriptId) {
		return readStrings(bodyOf(browser.get("/api/scripts/" + scriptId), 200), "$.expressions[*].sentences[*]");
	}

	private List<String> invalidFieldsOf(ResponseSpec response) {
		return readStrings(bodyOf(response, 400), "$.fieldErrors[*].field");
	}

}
