package com.chunkbook.expression;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.stream.IntStream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;

/** docs/test-checklist.md의 "여러 개 한 번에 저장하기" 표를 옮긴 테스트. */
class ExpressionBulkSaveApiTest extends ApiTest {

	private static final String RUSTY_SENTENCE = "My left hand is still **rusty**.";
	private static final String PUT_OFF_SENTENCE = "Stop **putting off** the dentist.";
	private static final String HANG_SENTENCE = "I just need to **get the hang of** it.";

	private TestBrowser browser;
	private int scriptB;
	private int putOffId;

	/** 지문 A에서 저장한 put off가 있고, 지금 레벨 3에 별이 2개다. */
	@BeforeEach
	void savePutOff() {
		browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		scriptB = createScript(browser, "치과");
		putOffId = createExpressionFromScript(browser, "put off", scriptA, "I kept **putting it off**.");
		jdbc.update("update expression set level = 3, check_count = 2");
	}

	@Test
	@DisplayName("새 표현은 만들고 이미 있는 표현은 합쳐서, 결과를 보낸 순서대로 준다")
	void save() {
		String saved = bodyOf(bulkSave(browser,
				fromScriptB("rusty", RUSTY_SENTENCE),
				fromScriptB("Put Off", PUT_OFF_SENTENCE),
				fromScriptB("get the hang of", HANG_SENTENCE)), 200);

		assertThat(readStrings(saved, "$.items[*].expression.textEn")).containsExactly("rusty", "put off", "get the hang of");
		assertThat(read(saved, "$.items[*].merged")).isEqualTo(List.of(false, true, false));
		assertThat(read(saved, "$.items[1].expression.id")).isEqualTo(putOffId);
		assertThat(countRows("expression")).isEqualTo(3);

		String putOff = openPutOff();
		assertThat(read(putOff, "$.meaningKo")).isEqualTo("뜻");
		assertThat(read(putOff, "$.level")).isEqualTo(3);
		assertThat(read(putOff, "$.checkCount")).isEqualTo(2);
		assertThat(sentencesInScriptB()).containsExactlyInAnyOrder(RUSTY_SENTENCE, PUT_OFF_SENTENCE, HANG_SENTENCE);
	}

	@Test
	@DisplayName("표현마다 고른 중요도로 저장한다")
	void importance() {
		String essential = """
				{ "type": "WORD", "textEn": "rusty", "meaningKo": "녹슨", "importance": 3, "sourceEn": "%s" }
				""".formatted(RUSTY_SENTENCE);

		String saved = bodyOf(bulkSave(browser, essential, fromScriptB("get the hang of", HANG_SENTENCE)), 200);

		assertThat(readInts(saved, "$.items[*].expression.importance")).containsExactly(3, 1);
	}

	@Test
	@DisplayName("같은 표현이 두 번 들어 있으면 하나로 합쳐지고 두 문장이 모두 남는다")
	void sameExpressionTwice() {
		String saved = bodyOf(bulkSave(browser,
				fromScriptB("rusty", RUSTY_SENTENCE),
				fromScriptB("Rusty", "My English is **rusty** too.")), 200);

		assertThat(read(saved, "$.items[*].merged")).isEqualTo(List.of(false, true));
		assertThat(read(saved, "$.items[1].expression.sourceEn")).isEqualTo(RUSTY_SENTENCE);
		assertThat(readStrings(saved, "$.items[1].expression.examples[*].en")).containsExactly("My English is **rusty** too.");
		assertThat(countRows("expression")).isEqualTo(2);
		assertThat(sentencesInScriptB()).containsExactly(RUSTY_SENTENCE, "My English is **rusty** too.");
	}

	@Test
	@DisplayName("칸이 틀리면 몇 번째 표현의 어느 칸인지 모두 알려 주고, 하나도 저장하지 않는다")
	void invalidFields() {
		assertThat(invalidFieldsOf(bulkSave(browser,
				fromScriptB("rusty", RUSTY_SENTENCE),
				"""
						{ "type": "CHUNK", "textEn": "get the hang of", "meaningKo": " ", "examples": [{ "en": "Hello." }] }
						""",
				fromScriptB("a".repeat(501), HANG_SENTENCE))))
				.containsExactlyInAnyOrder("expressions[1].meaningKo", "expressions[2].textEn");

		assertNothingSaved();
	}

	@Test
	@DisplayName("출처 문장, 예문, 구동사 종류가 규칙에 어긋날 때도 몇 번째인지 알려 준다")
	void invalidRules() {
		String withoutSource = """
				{
				  "type": "CHUNK", "textEn": "get the hang of", "meaningKo": "감을 잡다", "scriptId": %d,
				  "examples": [{ "en": "Hello." }]
				}
				""".formatted(scriptB);
		String withoutSentence = """
				{ "type": "CHUNK", "textEn": "get the hang of", "meaningKo": "감을 잡다" }
				""";
		String phrasalChunk = """
				{
				  "type": "CHUNK", "phrasalKind": "IDIOMATIC", "textEn": "get the hang of", "meaningKo": "감을 잡다",
				  "examples": [{ "en": "Hello." }]
				}
				""";

		assertThat(invalidFieldsOf(saveAsThird(withoutSource))).containsExactly("expressions[2].sourceEn");
		assertThat(invalidFieldsOf(saveAsThird(withoutSentence))).containsExactly("expressions[2].examples");
		assertThat(invalidFieldsOf(saveAsThird(phrasalChunk))).containsExactly("expressions[2].phrasalKind");

		assertNothingSaved();
	}

	@Test
	@DisplayName("남의 지문이 하나라도 섞여 있으면 404이고, 앞에서 저장한 것도 취소된다")
	void scriptOfAnotherUser() {
		TestBrowser friend = signup("friend@example.com");
		int friendScript = createScript(friend, "친구 지문");

		saveAsThird("""
				{
				  "type": "CHUNK", "textEn": "get the hang of", "meaningKo": "감을 잡다", "scriptId": %d,
				  "sourceEn": "%s"
				}
				""".formatted(friendScript, HANG_SENTENCE)).expectStatus().isNotFound();

		assertNothingSaved();
	}

	@Test
	@DisplayName("1개부터 100개까지 저장할 수 있다")
	void limits() {
		bulkSave(browser).expectStatus().isBadRequest();
		bulkSave(browser, "null").expectStatus().isBadRequest();
		bulkSave(browser, numbered(101)).expectStatus().isBadRequest();
		assertNothingSaved();

		bulkSave(browser, numbered(100)).expectStatus().isOk();
		assertThat(countRows("expression")).isEqualTo(101);
	}

	@Test
	@DisplayName("같은 요청을 동시에 두 번 보내도 표현과 예문이 두 번 생기지 않는다")
	void saveTwiceAtOnce() throws Exception {
		TestBrowser laptop = login("me@example.com");

		// 겹치는 순간이 매번 생기지는 않아서 열 번 해 본다
		for (int i = 1; i <= 10; i++) {
			String[] expressions = {
					fromScriptB("expression " + i, HANG_SENTENCE), fromScriptB("Put Off", "Sentence %d.".formatted(i)) };

			List<Integer> statuses = sendAtOnce(
					() -> bulkSave(browser, expressions),
					() -> bulkSave(laptop, expressions));

			assertThat(statuses).containsExactly(200, 200);
			assertThat(countRows("expression")).isEqualTo(i + 1);
			assertThat(countRows("example")).isEqualTo(i);
		}
	}

	private ResponseSpec bulkSave(TestBrowser browser, String... expressions) {
		return browser.post("/api/expressions/bulk", "{ \"expressions\": [" + String.join(", ", expressions) + "] }");
	}

	/** 저장할 수 있는 표현 두 개 뒤에 넣어서 보낸다. 앞의 하나는 새 표현이고, 하나는 put off에 합쳐진다. */
	private ResponseSpec saveAsThird(String expression) {
		return bulkSave(browser, fromScriptB("rusty", RUSTY_SENTENCE), fromScriptB("Put Off", PUT_OFF_SENTENCE), expression);
	}

	private String fromScriptB(String textEn, String sentence) {
		return """
				{ "type": "CHUNK", "textEn": "%s", "meaningKo": "새 뜻", "scriptId": %d, "sourceEn": "%s" }
				""".formatted(textEn, scriptB, sentence);
	}

	private String[] numbered(int count) {
		return IntStream.rangeClosed(1, count)
				.mapToObj(i -> fromScriptB("expression " + i, HANG_SENTENCE))
				.toArray(String[]::new);
	}

	/** 처음에 저장해 둔 put off만 그대로 있다. */
	private void assertNothingSaved() {
		assertThat(countRows("expression")).isEqualTo(1);
		assertThat(readStrings(openPutOff(), "$.examples[*].en")).isEmpty();
		assertThat(sentencesInScriptB()).isEmpty();
	}

	private String openPutOff() {
		return bodyOf(browser.get("/api/expressions/" + putOffId), 200);
	}

	private List<String> sentencesInScriptB() {
		return readStrings(bodyOf(browser.get("/api/scripts/" + scriptB), 200), "$.expressions[*].sentences[*]");
	}

	private List<String> invalidFieldsOf(ResponseSpec response) {
		return readStrings(bodyOf(response, 400), "$.fieldErrors[*].field");
	}

}
