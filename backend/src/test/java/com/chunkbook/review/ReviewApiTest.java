package com.chunkbook.review;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;

/** docs/test-checklist.md의 "복습 주기", "플래시카드로 볼 카드" 표와 "내 데이터"를 옮긴 테스트. */
class ReviewApiTest extends ApiTest {

	/** 시간을 정해 줘야 하는 테스트에서만 직접 부른다. 나머지는 모두 HTTP로 요청한다. */
	@Autowired
	private ReviewService reviewService;

	// 복습 주기

	@Test
	@DisplayName("제날짜에 암기함을 누르면 다음 복습이 점점 멀어지고, 모르겠다를 누르면 레벨 1로 돌아간다")
	void reviewOnSchedule() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "PHRASAL_VERB", "put off");
		setReviewState(id, 1, "2026-12-28T09:00+09:00");

		answerAt("2026-12-28T20:00+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 2, 0, "2026-12-31T00:00+09:00");

		answerAt("2026-12-31T20:00+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 3, 0, "2027-01-07T00:00+09:00");

		answerAt("2027-01-07T20:00+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 4, 0, "2027-01-21T00:00+09:00");

		answerAt("2027-01-21T20:00+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 5, 0, "2027-02-20T00:00+09:00");

		answerAt("2027-02-20T20:00+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 5, 0, "2027-03-22T00:00+09:00");

		answerAt("2027-03-22T20:00+09:00", id, ReviewResult.UNKNOWN);
		assertExpression(browser, id, 1, 1, "2027-03-23T00:00+09:00");

		answerAt("2027-03-23T20:00+09:00", id, ReviewResult.PASS);
		assertExpression(browser, id, 1, 1, "2027-03-24T00:00+09:00");

		answerAt("2027-03-24T20:00+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 2, 1, "2027-03-27T00:00+09:00");
	}

	@Test
	@DisplayName("밤 11시 50분에 외우면 72시간 뒤가 아니라 3일 뒤 0시에 나온다")
	void answerBeforeMidnight() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");
		setReviewState(id, 1, "2026-12-28T00:00+09:00");

		answerAt("2026-12-28T23:50+09:00", id, ReviewResult.KNOWN);

		assertExpression(browser, id, 2, 0, "2026-12-31T00:00+09:00");
	}

	@Test
	@DisplayName("새벽 0시 10분에 외우면 UTC 날짜가 아니라 한국 날짜로 3일 뒤에 나온다")
	void answerAfterMidnight() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");
		setReviewState(id, 1, "2026-12-28T00:00+09:00");

		answerAt("2026-12-29T00:10+09:00", id, ReviewResult.KNOWN);

		assertExpression(browser, id, 2, 0, "2027-01-01T00:00+09:00");
	}

	@Test
	@DisplayName("다음 복습 날짜의 0시가 되는 순간부터 오늘 복습에 나오고 레벨이 오른다")
	void dueAtMidnight() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");
		setReviewState(id, 2, "2026-12-29T00:00+09:00");

		assertThat(todayCardsAt("2026-12-28T23:59+09:00")).isEmpty();
		assertThat(todayCountAt("2026-12-28T23:59+09:00")).isZero();
		answerAt("2026-12-28T23:59+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 2, 0, "2026-12-29T00:00+09:00");

		assertThat(todayCardsAt("2026-12-29T00:00+09:00")).containsExactly("rusty");
		assertThat(todayCountAt("2026-12-29T00:00+09:00")).isEqualTo(1);
		answerAt("2026-12-29T00:00+09:00", id, ReviewResult.KNOWN);
		assertExpression(browser, id, 3, 0, "2027-01-05T00:00+09:00");
	}

	@Test
	@DisplayName("때가 안 된 카드는 맞혀도 그대로고, 패스와 모르겠다는 내일 다시 나온다")
	void answerBeforeDue() {
		TestBrowser browser = signup("me@example.com");
		int known = createExpression(browser, "WORD", "known");
		int passed = createExpression(browser, "WORD", "passed");
		int unknown = createExpression(browser, "WORD", "unknown");
		for (int id : List.of(known, passed, unknown)) {
			setReviewState(id, 3, "2027-01-07T00:00+09:00");
		}

		answerAt("2026-12-31T20:00+09:00", known, ReviewResult.KNOWN);
		answerAt("2026-12-31T20:00+09:00", passed, ReviewResult.PASS);
		answerAt("2026-12-31T20:00+09:00", unknown, ReviewResult.UNKNOWN);

		assertExpression(browser, known, 3, 0, "2027-01-07T00:00+09:00");
		assertExpression(browser, passed, 3, 0, "2027-01-01T00:00+09:00");
		assertExpression(browser, unknown, 1, 1, "2027-01-01T00:00+09:00");
	}

	@Test
	@DisplayName("채점하면 바뀐 레벨, 다음 복습, 별 개수를 준다")
	void answer() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");
		setReviewState(id, 4, "2026-12-28T00:00+09:00");

		Instant before = Instant.now();
		String answered = bodyOf(answer(browser, id, "UNKNOWN"), 200);
		String opened = bodyOf(browser.get("/api/expressions/" + id), 200);

		assertThat(read(answered, "$.expressionId")).isEqualTo(id);
		for (String response : List.of(answered, opened)) {
			assertThat(read(response, "$.level")).isEqualTo(1);
			assertThat(read(response, "$.checkCount")).isEqualTo(1);
			// 내일 0시는 24시간 안이다. 테스트가 도는 사이에 자정이 지날 수 있어서 한 시간 여유를 둔다
			assertThat(readTime(response, "$.nextReviewAt")).isAfter(before).isBefore(before.plus(Duration.ofHours(25)));
		}
		assertThat(readTime(answered, "$.nextReviewAt")).isEqualTo(readTime(opened, "$.nextReviewAt"));
	}

	@Test
	@DisplayName("암기함을 두 번 연달아 눌러도 레벨은 한 번만 오른다")
	void knownTwice() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");

		answer(browser, id, "KNOWN").expectStatus().isOk();
		answer(browser, id, "KNOWN").expectStatus().isOk();

		assertThat(read(bodyOf(browser.get("/api/expressions/" + id), 200), "$.level")).isEqualTo(2);
	}

	@Test
	@DisplayName("두 기기에서 동시에 암기함을 눌러도 레벨은 한 번만 오른다")
	void knownTwiceAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");

		for (int i = 1; i <= 10; i++) {
			int id = createExpression(phone, "WORD", "word " + i);

			List<Integer> statuses = sendAtOnce(
					() -> answer(phone, id, "KNOWN"),
					() -> answer(laptop, id, "KNOWN"));

			assertThat(statuses).containsExactly(200, 200);
			assertThat(read(bodyOf(phone.get("/api/expressions/" + id), 200), "$.level")).isEqualTo(2);
		}
	}

	@Test
	@DisplayName("모르겠다와 별 체크를 동시에 해도 별이 2개 오른다")
	void unknownAndCheckAtOnce() throws Exception {
		TestBrowser phone = signup("me@example.com");
		TestBrowser laptop = login("me@example.com");

		for (int i = 1; i <= 10; i++) {
			int id = createExpression(phone, "WORD", "word " + i);

			List<Integer> statuses = sendAtOnce(
					() -> answer(phone, id, "UNKNOWN"),
					() -> laptop.post("/api/expressions/checks", """
							{ "expressionIds": [%d] }
							""".formatted(id)));

			assertThat(statuses).containsExactly(200, 200);
			assertThat(read(bodyOf(phone.get("/api/expressions/" + id), 200), "$.checkCount")).isEqualTo(2);
		}
	}

	@Test
	@DisplayName("표현 id나 결과가 없으면 어느 칸인지 알려 주고, 모르는 결과도 받지 않는다")
	void invalidAnswer() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");

		String empty = bodyOf(browser.post("/api/reviews", "{}"), 400);
		answer(browser, id, "MAYBE").expectStatus().isBadRequest();

		assertThat(readStrings(empty, "$.fieldErrors[*].field")).containsExactlyInAnyOrder("expressionId", "result");
		assertThat(countRows("review_log")).isZero();
	}

	@Test
	@DisplayName("카드를 넘길 때마다 누른 것과 시간을 기록한다. 때가 안 된 카드도 기록한다")
	void log() {
		TestBrowser browser = signup("me@example.com");
		int due = createExpression(browser, "WORD", "due");
		int notDue = createExpression(browser, "WORD", "not due");
		setReviewState(due, 1, "2026-12-28T00:00+09:00");
		setReviewState(notDue, 3, "2027-01-07T00:00+09:00");

		answerAt("2026-12-28T20:00+09:00", due, ReviewResult.UNKNOWN);
		answerAt("2026-12-28T20:01+09:00", notDue, ReviewResult.KNOWN);
		answerAt("2026-12-29T00:02+09:00", notDue, ReviewResult.PASS);

		List<String> logs = jdbc.query("select * from review_log order by id", (row, i) -> "%d %s %s %s".formatted(
				row.getInt("expression_id"), row.getString("result"), row.getString("source"),
				row.getTimestamp("reviewed_at").toInstant()));
		assertThat(logs).containsExactly(
				due + " UNKNOWN FLASHCARD 2026-12-28T11:00:00Z",
				notDue + " KNOWN FLASHCARD 2026-12-28T11:01:00Z",
				notDue + " PASS FLASHCARD 2026-12-28T15:02:00Z");
	}

	// 플래시카드로 볼 카드

	@Test
	@DisplayName("오늘 복습은 때가 된 것만, 전체 섞기는 모두 준다")
	void todayAndAll() {
		TestBrowser browser = signup("me@example.com");
		createExpression(browser, "WORD", "just saved");
		setReviewState(createExpression(browser, "WORD", "overdue"), 2, "2026-12-01T00:00+09:00");
		setReviewState(createExpression(browser, "WORD", "not yet"), 2, "2999-01-01T00:00+09:00");

		assertThat(cardsAt(browser, "?pool=TODAY")).containsExactlyInAnyOrder("just saved", "overdue");
		assertThat(cardsAt(browser, "?pool=ALL")).containsExactlyInAnyOrder("just saved", "overdue", "not yet");
	}

	@Test
	@DisplayName("자주 모르는 것은 별이 2개 이상인 것만 주고, 개수를 정할 수도 있다")
	void marked() {
		TestBrowser browser = signup("me@example.com");
		for (int stars = 0; stars <= 3; stars++) {
			setStars(createExpression(browser, "WORD", "star " + stars), stars);
		}

		assertThat(cardsAt(browser, "?pool=MARKED")).containsExactlyInAnyOrder("star 2", "star 3");
		assertThat(cardsAt(browser, "?pool=MARKED&minCheck=3")).containsExactly("star 3");
	}

	@Test
	@DisplayName("지문을 고르면 출처나 예문이 그 지문에서 온 것을 주고, 여러 지문에 있어도 한 번만 준다")
	void scripts() {
		TestBrowser browser = signup("me@example.com");
		int scriptA = createScript(browser, "피아노");
		int scriptB = createScript(browser, "치과");
		createExpressionFromScript(browser, "from a", scriptA, "Sentence in A.");
		createExpressionFromScript(browser, "from a and b", scriptA, "Another sentence in A.");
		createExpressionFromScript(browser, "from a and b", scriptB, "Sentence in B.");
		int notDue = createExpressionFromScript(browser, "from b", scriptB, "Another sentence in B.");
		setReviewState(notDue, 2, "2999-01-01T00:00+09:00");
		createExpression(browser, "WORD", "from nowhere");

		assertThat(cardsAt(browser, "?pool=SCRIPT&scriptIds=" + scriptB))
				.containsExactlyInAnyOrder("from a and b", "from b");
		assertThat(cardsAt(browser, "?pool=SCRIPT&scriptIds=" + scriptA + "," + scriptB))
				.containsExactlyInAnyOrder("from a", "from a and b", "from b");
	}

	@Test
	@DisplayName("지문은 하나부터 100개까지 고를 수 있다")
	void scriptLimits() {
		TestBrowser browser = signup("me@example.com");

		String notPicked = bodyOf(browser.get("/api/reviews/cards?pool=SCRIPT"), 400);
		browser.get("/api/reviews/cards?pool=SCRIPT&scriptIds=").expectStatus().isBadRequest();
		browser.get("/api/reviews/cards?pool=SCRIPT&scriptIds=" + numbers(101)).expectStatus().isBadRequest();
		browser.get("/api/reviews/cards?pool=SCRIPT&scriptIds=" + numbers(100)).expectStatus().isOk();

		assertThat(readStrings(notPicked, "$.fieldErrors[*].field")).containsExactly("scriptIds");
	}

	@Test
	@DisplayName("무엇을 볼지 꼭 정해야 한다")
	void poolRequired() {
		TestBrowser browser = signup("me@example.com");

		browser.get("/api/reviews/cards").expectStatus().isBadRequest();
		browser.get("/api/reviews/cards?pool=TOMORROW").expectStatus().isBadRequest();
	}

	@Test
	@DisplayName("고른 종류만 준다. 하나도 고르지 않으면 아무것도 주지 않는다")
	void types() {
		TestBrowser browser = signup("me@example.com");
		int script = createScript(browser, "피아노");
		for (String type : List.of("WORD", "PHRASAL_VERB", "CHUNK", "SENTENCE")) {
			int id = createExpression(browser, type, type);
			createExpressionFromScript(browser, type, script, "Sentence with " + type + ".");
			setStars(id, 2);
		}

		for (String pool : List.of("TODAY", "ALL", "MARKED", "SCRIPT&scriptIds=" + script)) {
			assertThat(cardsAt(browser, "?pool=" + pool)).as(pool).hasSize(4);
			assertThat(cardsAt(browser, "?types=WORD,CHUNK&pool=" + pool)).as(pool)
					.containsExactlyInAnyOrder("WORD", "CHUNK");
			assertThat(cardsAt(browser, "?types=&pool=" + pool)).as(pool).isEmpty();
		}
	}

	@Test
	@DisplayName("카드에는 출처 문장이 나오고, 출처가 없으면 첫 번째 예문이 나온다")
	void sentence() {
		TestBrowser browser = signup("me@example.com");
		int script = createScript(browser, "피아노");
		browser.post("/api/expressions", """
				{
				  "type": "PHRASAL_VERB", "textEn": "put off", "meaningKo": "미루다", "scriptId": %d,
				  "sourceEn": "I kept **putting it off**.", "sourceKo": null,
				  "examples": [{ "en": "Stop **putting off** the dentist.", "ko": "치과 그만 미뤄." }]
				}
				""".formatted(script)).expectStatus().isCreated();
		browser.post("/api/expressions", """
				{
				  "type": "WORD", "textEn": "rusty", "meaningKo": "녹슨",
				  "examples": [
				    { "en": "My left hand is **rusty**.", "ko": "왼손이 녹슬었어." },
				    { "en": "A **rusty** nail.", "ko": "녹슨 못." }
				  ]
				}
				""").expectStatus().isCreated();

		String withSource = bodyOf(browser.get("/api/reviews/cards?pool=ALL&types=PHRASAL_VERB"), 200);
		assertThat(read(withSource, "$.items[0].type")).isEqualTo("PHRASAL_VERB");
		assertThat(read(withSource, "$.items[0].textEn")).isEqualTo("put off");
		assertThat(read(withSource, "$.items[0].meaningKo")).isEqualTo("미루다");
		assertThat(read(withSource, "$.items[0].sentenceEn")).isEqualTo("I kept **putting it off**.");
		assertThat(read(withSource, "$.items[0].sentenceKo")).isNull();
		assertThat(read(withSource, "$.items[0].script.id")).isEqualTo(script);
		assertThat(read(withSource, "$.items[0].script.title")).isEqualTo("피아노");

		String withoutSource = bodyOf(browser.get("/api/reviews/cards?pool=ALL&types=WORD"), 200);
		assertThat(readStrings(withoutSource, "$.items[*].sentenceEn")).containsExactly("My left hand is **rusty**.");
		assertThat(readStrings(withoutSource, "$.items[*].sentenceKo")).containsExactly("왼손이 녹슬었어.");
		assertThat(read(withoutSource, "$.items[0].script")).isNull();
	}

	@Test
	@DisplayName("부를 때마다 순서가 다르다")
	void shuffled() {
		TestBrowser browser = signup("me@example.com");
		int script = createScript(browser, "피아노");
		List<String> saved = IntStream.rangeClosed(1, 20).mapToObj(i -> "word " + i).toList();
		for (String textEn : saved) {
			setStars(createExpressionFromScript(browser, textEn, script, "Sentence."), 2);
		}

		for (String pool : List.of("TODAY", "ALL", "MARKED", "SCRIPT&scriptIds=" + script)) {
			// 섞는데도 세 번 모두 같은 순서가 나올 확률은 0이라고 봐도 된다
			Set<List<String>> orders = new HashSet<>();
			for (int i = 0; i < 3; i++) {
				List<String> cards = cardsAt(browser, "?pool=" + pool);
				assertThat(cards).containsExactlyInAnyOrderElementsOf(saved);
				orders.add(cards);
			}
			assertThat(orders).as(pool).hasSizeGreaterThan(1);
		}
	}

	@Test
	@DisplayName("오늘 복습은 중요도가 높은 것부터 나오고, 중요도가 같은 것끼리는 부를 때마다 순서가 다르다")
	void todayStartsWithImportant() {
		TestBrowser browser = signup("me@example.com");
		for (int importance : List.of(1, 3, 2)) {
			for (int i = 1; i <= 10; i++) {
				int id = createExpression(browser, "WORD", "importance %d word %d".formatted(importance, i));
				jdbc.update("update expression set importance = ? where id = ?", importance, id);
			}
		}

		Set<List<String>> orders = new HashSet<>();
		for (int i = 0; i < 3; i++) {
			List<String> cards = cardsAt(browser, "?pool=TODAY");
			assertThat(cards).hasSize(30);
			assertThat(cards.subList(0, 10)).allMatch(card -> card.startsWith("importance 3"));
			assertThat(cards.subList(10, 20)).allMatch(card -> card.startsWith("importance 2"));
			assertThat(cards.subList(20, 30)).allMatch(card -> card.startsWith("importance 1"));
			orders.add(cards);
		}
		assertThat(orders).hasSizeGreaterThan(1);

		// 전체 섞기는 중요도를 보지 않는다. 30장을 섞었는데 앞의 10장이 모두 필수일 확률은 0이라고 봐도 된다
		assertThat(cardsAt(browser, "?pool=ALL").subList(0, 10)).anyMatch(card -> !card.startsWith("importance 3"));
	}

	@Test
	@DisplayName("한 번에 500장까지 준다")
	void maxCards() {
		TestBrowser browser = signup("me@example.com");
		jdbc.update("""
				insert into expression (user_id, type, text_en, meaning_ko, source_en, created_at, updated_at)
				select u.id, 'WORD', 'word ' || n, '뜻', 'Sentence.', now(), now()
				from users u, generate_series(1, 501) n
				""");

		for (String pool : List.of("TODAY", "ALL")) {
			assertThat(cardsAt(browser, "?pool=" + pool)).as(pool).hasSize(500).doesNotHaveDuplicates();
		}
		assertCounts(browser, "", 501, 501, 0);
	}

	@Test
	@DisplayName("장수는 오늘 복습, 전체, 별 2개 이상을 각각 센다")
	void counts() {
		TestBrowser browser = signup("me@example.com");
		assertCounts(browser, "", 0, 0, 0);

		setStars(createExpression(browser, "WORD", "due word with 1 star"), 1);
		setStars(createExpression(browser, "SENTENCE", "due sentence with 3 stars"), 3);
		int notDue = createExpression(browser, "WORD", "not due word with 2 stars");
		setReviewState(notDue, 2, "2999-01-01T00:00+09:00");
		setStars(notDue, 2);

		assertCounts(browser, "", 2, 3, 2);
		assertCounts(browser, "?types=WORD", 1, 2, 1);
		assertCounts(browser, "?types=", 0, 0, 0);
		assertCounts(browser, "?minCheck=3", 2, 3, 1);
	}

	// 내 데이터

	@Test
	@DisplayName("남의 표현은 채점할 수 없고, 내 카드와 장수에 섞이지도 않는다")
	void onlyMine() {
		TestBrowser me = signup("me@example.com");
		TestBrowser friend = signup("friend@example.com");
		int friendScript = createScript(friend, "친구 지문");
		int friendExpression = createExpressionFromScript(friend, "friend's", friendScript, "Sentence.");
		setStars(friendExpression, 2);

		answer(me, friendExpression, "UNKNOWN").expectStatus().isNotFound();
		answer(me, 999_999, "UNKNOWN").expectStatus().isNotFound();

		assertThat(read(bodyOf(friend.get("/api/expressions/" + friendExpression), 200), "$.checkCount")).isEqualTo(2);
		assertThat(countRows("review_log")).isZero();
		for (String pool : List.of("TODAY", "ALL", "MARKED", "SCRIPT&scriptIds=" + friendScript)) {
			assertThat(cardsAt(me, "?pool=" + pool)).as(pool).isEmpty();
			assertThat(cardsAt(friend, "?pool=" + pool)).as(pool).containsExactly("friend's");
		}
		assertCounts(me, "", 0, 0, 0);
	}

	@Test
	@DisplayName("로그인하지 않으면 모두 401이다")
	void loginRequired() {
		TestBrowser stranger = openApp();

		stranger.get("/api/reviews/counts").expectStatus().isUnauthorized();
		stranger.get("/api/reviews/cards?pool=ALL").expectStatus().isUnauthorized();
		answer(stranger, 1, "KNOWN").expectStatus().isUnauthorized();
	}

	private ResponseSpec answer(TestBrowser browser, int id, String result) {
		return browser.post("/api/reviews", """
				{ "expressionId": %d, "result": "%s" }
				""".formatted(id, result));
	}

	/** 정한 시간에 카드를 넘긴다. */
	private void answerAt(String time, int id, ReviewResult result) {
		reviewService.review(myUserId(), new ReviewRequest((long) id, result), toInstant(time));
	}

	/** 정한 시간에 부른 오늘 복습. */
	private List<String> todayCardsAt(String time) {
		return reviewService.getCards(myUserId(), CardPool.TODAY, null, 2, null, toInstant(time))
				.items().stream().map(ReviewCard::textEn).toList();
	}

	private long todayCountAt(String time) {
		return reviewService.getCounts(myUserId(), null, 2, toInstant(time)).today();
	}

	/** 유저가 한 명일 때 쓴다. */
	private Long myUserId() {
		return jdbc.queryForObject("select id from users", Long.class);
	}

	private static Instant toInstant(String time) {
		return OffsetDateTime.parse(time).toInstant();
	}

	private void setReviewState(int id, int level, String nextReviewAt) {
		jdbc.update("update expression set level = ?, next_review_at = ? where id = ?",
				level, Timestamp.from(toInstant(nextReviewAt)), id);
	}

	private void setStars(int id, int checkCount) {
		jdbc.update("update expression set check_count = ? where id = ?", checkCount, id);
	}

	private void assertExpression(TestBrowser browser, int id, int level, int checkCount, String nextReviewAt) {
		String expression = bodyOf(browser.get("/api/expressions/" + id), 200);
		assertThat(read(expression, "$.level")).isEqualTo(level);
		assertThat(read(expression, "$.checkCount")).isEqualTo(checkCount);
		assertThat(readTime(expression, "$.nextReviewAt")).isEqualTo(toInstant(nextReviewAt));
	}

	private void assertCounts(TestBrowser browser, String query, int today, int all, int marked) {
		String counts = bodyOf(browser.get("/api/reviews/counts" + query), 200);
		assertThat(List.of(read(counts, "$.today"), read(counts, "$.all"), read(counts, "$.marked")))
				.containsExactly(today, all, marked);
	}

	private List<String> cardsAt(TestBrowser browser, String query) {
		return readStrings(bodyOf(browser.get("/api/reviews/cards" + query), 200), "$.items[*].textEn");
	}

	/** 1,2,3,... */
	private String numbers(int count) {
		return IntStream.rangeClosed(1, count).mapToObj(String::valueOf).collect(Collectors.joining(","));
	}

}
