package com.chunkbook.expression;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;

/** docs/test-checklist.md의 "단어장", "이 지문의 표현", "목록 넘기기" 표와 "내 데이터"를 옮긴 테스트. */
class ExpressionListApiTest extends ApiTest {

	// 단어장

	@Test
	@DisplayName("고른 종류만 준다")
	void filterByType() {
		TestBrowser browser = signup("me@example.com");
		createExpression(browser, "WORD", "rusty");
		createExpression(browser, "PHRASAL_VERB", "put off");
		createExpression(browser, "CHUNK", "get the hang of");
		createExpression(browser, "SENTENCE", "It all came back to me.");

		assertThat(expressionsAt(browser, "?types=WORD,CHUNK")).containsExactly("get the hang of", "rusty");
		assertThat(expressionsAt(browser, "?types=")).isEmpty();
		assertThat(expressionsAt(browser, "")).hasSize(4);
		browser.get("/api/expressions?types=IDIOM").expectStatus().isBadRequest();
	}

	@Test
	@DisplayName("별이 정한 개수 이상인 것만 준다")
	void filterByStars() {
		TestBrowser browser = signup("me@example.com");
		for (int stars = 0; stars <= 3; stars++) {
			int id = createExpression(browser, "WORD", "star " + stars);
			jdbc.update("update expression set check_count = ? where id = ?", stars, id);
		}

		assertThat(expressionsAt(browser, "?minCheck=2")).containsExactly("star 3", "star 2");
	}

	@Test
	@DisplayName("중요도가 정한 단계 이상인 것만 준다")
	void filterByImportance() {
		TestBrowser browser = signup("me@example.com");
		for (int importance = 1; importance <= 3; importance++) {
			int id = createExpression(browser, "WORD", "importance " + importance);
			jdbc.update("update expression set importance = ? where id = ?", importance, id);
		}

		assertThat(expressionsAt(browser, "?minImportance=2")).containsExactly("importance 3", "importance 2");
		assertThat(expressionsAt(browser, "?minImportance=3")).containsExactly("importance 3");
		browser.get("/api/expressions?minImportance=0").expectStatus().isBadRequest();
		browser.get("/api/expressions?minImportance=4").expectStatus().isBadRequest();
	}

	@Test
	@DisplayName("지문을 고르면 출처나 예문이 그 지문에서 온 표현을 모두 준다")
	void filterByScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		createExpressionFromScript(browser, "from b", scriptB, "Sentence in B.");
		createExpressionFromScript(browser, "from a and b", scriptA, "Sentence in A.");
		createExpressionFromScript(browser, "from a and b", scriptB, "Another sentence in B.");
		createExpressionFromScript(browser, "from a", scriptA, "Another sentence in A.");
		createExpression(browser, "WORD", "from nowhere");

		String list = bodyOf(browser.get("/api/expressions?scriptId=" + scriptB), 200);

		assertThat(readStrings(list, "$.items[*].textEn")).containsExactly("from a and b", "from b");
		// 지문은 처음 저장한 곳을 보여 준다
		assertThat(readStrings(list, "$.items[*].script.title")).containsExactly("피아노", "치과");
	}

	@Test
	@DisplayName("지문 없는 표현만 고르면 예문이라도 지문에 연결된 표현은 빠진다")
	void filterWithoutScript() {
		TestBrowser browser = signup("me@example.com");
		int script = createScript(browser, "피아노");
		createExpression(browser, "WORD", "from nowhere");
		createExpressionFromScript(browser, "source from script", script, "Sentence in script.");
		browser.post("/api/expressions", """
				{ "type": "WORD", "textEn": "example from script", "meaningKo": "뜻", "sourceEn": "Typed by hand." }
				""").expectStatus().isCreated();
		createExpressionFromScript(browser, "example from script", script, "Another sentence in script.");

		String list = bodyOf(browser.get("/api/expressions?withoutScript=true"), 200);

		assertThat(readStrings(list, "$.items[*].textEn")).containsExactly("from nowhere");
		assertThat(read(list, "$.items[0].script")).isNull();
	}

	@Test
	@DisplayName("지문을 고르면서 지문 없는 표현만 달라고 할 수는 없다")
	void scriptAndWithoutScript() {
		TestBrowser browser = signup("me@example.com");
		int script = createScript(browser, "피아노");

		browser.get("/api/expressions?withoutScript=true&scriptId=" + script)
				.expectStatus().isBadRequest()
				.expectBody().jsonPath("$.code").isEqualTo("INVALID_INPUT");
	}

	@Test
	@DisplayName("별 체크를 하면 별만 하나씩 오르고, 레벨과 다음 복습은 그대로다")
	void check() {
		TestBrowser browser = signup("me@example.com");
		int first = createExpression(browser, "WORD", "rusty");
		int second = createExpression(browser, "CHUNK", "get the hang of");
		int notChecked = createExpression(browser, "PHRASAL_VERB", "put off");
		jdbc.update("update expression set check_count = 3, level = 4, next_review_at = '2027-01-20T15:00:00Z' where id = ?", first);

		String checked = bodyOf(browser.post("/api/expressions/checks", checkJson(first, second)), 200);

		assertThat(readInts(checked, "$.items[?(@.id == %d)].checkCount".formatted(first))).containsExactly(4);
		assertThat(readInts(checked, "$.items[?(@.id == %d)].checkCount".formatted(second))).containsExactly(1);
		assertThat(starsOf(browser, notChecked)).isZero();
		String expression = bodyOf(browser.get("/api/expressions/" + first), 200);
		assertThat(read(expression, "$.checkCount")).isEqualTo(4);
		assertThat(read(expression, "$.level")).isEqualTo(4);
		assertThat(read(expression, "$.nextReviewAt")).isEqualTo("2027-01-20T15:00:00Z");
		assertThat(jdbc.queryForList("select expression_id from review_log where source = 'CHECK' and result = 'UNKNOWN'",
				Integer.class)).containsExactlyInAnyOrder(first, second);
		assertThat(countRows("review_log")).isEqualTo(2);
	}

	@Test
	@DisplayName("같은 표현을 두 번 넣어도 별은 하나만 오른다")
	void checkSameExpressionTwice() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");

		browser.post("/api/expressions/checks", checkJson(id, id)).expectStatus().isOk();

		assertThat(starsOf(browser, id)).isEqualTo(1);
		assertThat(countRows("review_log")).isEqualTo(1);
	}

	@Test
	@DisplayName("같은 표현에 동시에 별 체크를 두 번 하면 별이 2개 오른다")
	void checkTwiceAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");

		for (int i = 1; i <= 10; i++) {
			int id = createExpression(phone, "WORD", "word " + i);

			List<Integer> statuses = sendAtOnce(
					() -> phone.post("/api/expressions/checks", checkJson(id)),
					() -> laptop.post("/api/expressions/checks", checkJson(id)));

			assertThat(statuses).containsExactly(200, 200);
			assertThat(starsOf(phone, id)).isEqualTo(2);
			assertThat(countRows("review_log where expression_id = " + id)).isEqualTo(2);
		}
	}

	@Test
	@DisplayName("별 체크할 표현이 없거나 100개를 넘으면 400이다")
	void checkLimits() {
		TestBrowser browser = signup("me@example.com");
		int[] ids = IntStream.rangeClosed(1, 101).map(i -> createExpression(browser, "WORD", "word " + i)).toArray();

		browser.post("/api/expressions/checks", checkJson()).expectStatus().isBadRequest();
		browser.post("/api/expressions/checks", checkJson(ids)).expectStatus().isBadRequest();
		assertThat(countRows("review_log")).isZero();

		browser.post("/api/expressions/checks", checkJson(IntStream.of(ids).limit(100).toArray())).expectStatus().isOk();
		assertThat(countRows("expression where check_count = 1")).isEqualTo(100);
	}

	@Test
	@DisplayName("별 체크 목록에 남의 표현이 섞여 있으면 404이고, 내 표현의 별도 그대로다")
	void checkExpressionOfAnotherUser() {
		TestBrowser me = signup("me@example.com");
		int mine = createExpression(me, "WORD", "rusty");
		int friends = createExpression(signup("friend@example.com"), "WORD", "rusty");

		me.post("/api/expressions/checks", checkJson(mine, friends)).expectStatus().isNotFound();

		assertThat(countRows("expression where check_count = 0")).isEqualTo(2);
		assertThat(countRows("review_log")).isZero();
	}

	// 이 지문의 표현

	@Test
	@DisplayName("지문을 열면 이 지문의 표현이 저장한 순서대로 있고, 문장은 이 지문에서 온 것만 있다")
	void expressionsInScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		int both = createExpressionFromScript(browser, "put off", scriptA, "I kept **putting it off**.");
		createExpressionFromScript(browser, "rusty", scriptA, "My left hand is still **rusty**.");
		int onlyB = createExpressionFromScript(browser, "get the hang of", scriptB, "I'll **get the hang of** flossing.");
		createExpressionFromScript(browser, "put off", scriptB, "Stop **putting off** the dentist.");
		createExpressionFromScript(browser, "put off", scriptB, "Don't **put it off** again.");
		// 본문을 고친 뒤의 응답도 지문을 열었을 때와 같다
		String updated = bodyOf(browser.put("/api/scripts/" + scriptB, """
				{ "title": "치과", "bodyMd": "Stop putting off the dentist." }
				"""), 200);

		for (String script : List.of(updated, bodyOf(browser.get("/api/scripts/" + scriptB), 200))) {
			assertThat(readInts(script, "$.expressions[*].id")).containsExactly(both, onlyB);
			assertThat(readStrings(script, "$.expressions[0].sentences[*]"))
					.containsExactly("Stop **putting off** the dentist.", "Don't **put it off** again.");
			assertThat(readStrings(script, "$.expressions[1].sentences[*]"))
					.containsExactly("I'll **get the hang of** flossing.");
			assertThat(read(script, "$.expressions[0].type")).isEqualTo("PHRASAL_VERB");
			assertThat(read(script, "$.expressions[0].textEn")).isEqualTo("put off");
			assertThat(read(script, "$.expressions[0].meaningKo")).isEqualTo("뜻");
		}
	}

	/** 복습하면 다음 복습 날짜가 밀린다. 순서를 정해 주지 않으면 DB는 그 날짜순으로 줄 때가 있다. */
	@Test
	@DisplayName("먼저 저장한 표현을 복습해도 지문을 열면 저장한 순서대로 있다")
	void orderInScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptId = createScript(browser, "피아노");
		int first = createExpressionFromScript(browser, "put off", scriptId, "I kept **putting it off**.");
		int second = createExpressionFromScript(browser, "rusty", scriptId, "My left hand is still **rusty**.");

		browser.post("/api/reviews", """
				{ "expressionId": %d, "result": "KNOWN" }
				""".formatted(first)).expectStatus().isOk();

		String script = bodyOf(browser.get("/api/scripts/" + scriptId), 200);
		assertThat(readInts(script, "$.expressions[*].id")).containsExactly(first, second);
	}

	@Test
	@DisplayName("지문 목록의 표현 개수는 출처와 예문을 모두 보고, 같은 표현은 한 번만 센다")
	void expressionCount() {
		TestBrowser browser = signup("me@example.com");
		createScript(browser, "표현 없음");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		// put off는 A에서 두 문장, B에서 한 문장을 저장했다
		createExpressionFromScript(browser, "put off", scriptA, "I kept **putting it off**.");
		createExpressionFromScript(browser, "put off", scriptA, "I **put it off** again.");
		createExpressionFromScript(browser, "put off", scriptB, "Stop **putting off** the dentist.");
		createExpressionFromScript(browser, "rusty", scriptA, "My left hand is still **rusty**.");

		String list = bodyOf(browser.get("/api/scripts"), 200);

		assertThat(readStrings(list, "$.items[*].title")).containsExactly("치과", "피아노", "표현 없음");
		assertThat(readInts(list, "$.items[*].expressionCount")).containsExactly(1, 2, 0);
	}

	@Test
	@DisplayName("지문을 지워도 표현과 문장은 남고 연결만 끊긴다")
	void deletedScript() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		int id = createExpressionFromScript(browser, "put off", scriptA, "I kept **putting it off**.");
		createExpressionFromScript(browser, "put off", scriptB, "Stop **putting off** the dentist.");

		browser.delete("/api/scripts/" + scriptA).expectStatus().isNoContent();
		browser.delete("/api/scripts/" + scriptB).expectStatus().isNoContent();

		String expression = bodyOf(browser.get("/api/expressions/" + id), 200);
		assertThat(read(expression, "$.script")).isNull();
		assertThat(read(expression, "$.sourceEn")).isEqualTo("I kept **putting it off**.");
		assertThat(readStrings(expression, "$.examples[*].en")).containsExactly("Stop **putting off** the dentist.");
	}

	// 목록 넘기기

	@Test
	@DisplayName("최근에 만든 것부터 주고, 마지막 쪽이면 nextCursor가 null이다")
	void pages() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 5; i++) {
			createExpression(browser, "WORD", "word " + i);
		}

		String first = bodyOf(browser.get("/api/expressions?limit=2"), 200);
		String second = bodyOf(browser.get("/api/expressions?limit=2&cursor=" + read(first, "$.nextCursor")), 200);
		String third = bodyOf(browser.get("/api/expressions?limit=2&cursor=" + read(second, "$.nextCursor")), 200);

		assertThat(readStrings(first, "$.items[*].textEn")).containsExactly("word 5", "word 4");
		assertThat(readStrings(second, "$.items[*].textEn")).containsExactly("word 3", "word 2");
		assertThat(readStrings(third, "$.items[*].textEn")).containsExactly("word 1");
		assertThat(read(third, "$.nextCursor")).isNull();
	}

	@Test
	@DisplayName("마지막 쪽이 꽉 차도 빈 쪽을 한 번 더 부르게 하지 않는다")
	void lastPageIsFull() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 4; i++) {
			createExpression(browser, "WORD", "word " + i);
		}

		String first = bodyOf(browser.get("/api/expressions?limit=2"), 200);
		String second = bodyOf(browser.get("/api/expressions?limit=2&cursor=" + read(first, "$.nextCursor")), 200);

		assertThat(readStrings(second, "$.items[*].textEn")).containsExactly("word 2", "word 1");
		assertThat(read(second, "$.nextCursor")).isNull();
	}

	@Test
	@DisplayName("목록을 넘기는 사이에 표현이 새로 생겨도 다음 쪽이 밀리지 않는다")
	void savedWhilePaging() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 4; i++) {
			createExpression(browser, "WORD", "word " + i);
		}

		String first = bodyOf(browser.get("/api/expressions?limit=2"), 200);
		createExpression(browser, "WORD", "just saved");
		String second = bodyOf(browser.get("/api/expressions?limit=2&cursor=" + read(first, "$.nextCursor")), 200);

		assertThat(readStrings(second, "$.items[*].textEn")).containsExactly("word 2", "word 1");
	}

	@Test
	@DisplayName("한 번에 20개를 주고, 100개까지만 부를 수 있다")
	void limit() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 21; i++) {
			createExpression(browser, "WORD", "word " + i);
		}

		assertThat(expressionsAt(browser, "")).hasSize(20);
		assertThat(expressionsAt(browser, "?limit=100")).hasSize(21);
		browser.get("/api/expressions?limit=0").expectStatus().isBadRequest();
		browser.get("/api/expressions?limit=101").expectStatus().isBadRequest();
	}

	// 내 데이터

	@Test
	@DisplayName("단어장에 남의 표현이 섞이지 않고, 남의 지문을 고르면 비어 있다")
	void listHasOnlyMine() {
		TestBrowser me = signup("me@example.com");
		TestBrowser friend = signup("friend@example.com");
		createExpression(me, "WORD", "mine");
		int friendScript = createScript(friend, "친구 지문");
		createExpressionFromScript(friend, "friend's", friendScript, "Sentence.");

		assertThat(expressionsAt(me, "")).containsExactly("mine");
		assertThat(expressionsAt(me, "?withoutScript=true")).containsExactly("mine");
		assertThat(expressionsAt(me, "?scriptId=" + friendScript)).isEmpty();
	}

	private List<String> expressionsAt(TestBrowser browser, String query) {
		return readStrings(bodyOf(browser.get("/api/expressions" + query), 200), "$.items[*].textEn");
	}

	private int starsOf(TestBrowser browser, int id) {
		return (int) read(bodyOf(browser.get("/api/expressions/" + id), 200), "$.checkCount");
	}

	private String checkJson(int... expressionIds) {
		return IntStream.of(expressionIds).mapToObj(String::valueOf)
				.collect(Collectors.joining(", ", "{ \"expressionIds\": [", "] }"));
	}

}
