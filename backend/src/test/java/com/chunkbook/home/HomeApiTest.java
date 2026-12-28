package com.chunkbook.home;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import com.chunkbook.ApiTest;
import com.chunkbook.TestBrowser;
import com.chunkbook.home.HomeResponse.HomeExpression;
import com.chunkbook.review.DailyReview;
import com.chunkbook.review.ReviewRequest;
import com.chunkbook.review.ReviewResult;
import com.chunkbook.review.ReviewService;

/** docs/test-checklist.md의 "홈" 표와 "내 데이터"를 옮긴 테스트. */
class HomeApiTest extends ApiTest {

	/** 시간을 정해 줘야 하는 테스트에서만 직접 부른다. 나머지는 모두 HTTP로 요청한다. */
	@Autowired
	private HomeService homeService;

	@Autowired
	private ReviewService reviewService;

	// 잔디

	@Test
	@DisplayName("막 가입했으면 56일의 잔디가 모두 0이고 나머지는 비어 있다")
	void empty() {
		TestBrowser browser = signup("me@example.com");

		String home = bodyOf(browser.get("/api/home"), 200);
		assertThat(readInts(home, "$.dailyReviews[*].count")).hasSize(56).containsOnly(0);
		assertThat(readInts(home, "$.sentences")).isEmpty();
		assertThat(readInts(home, "$.expressions")).isEmpty();
		assertThat(readInts(home, "$.scripts")).isEmpty();

		List<LocalDate> dates = grassAt("2026-12-28T12:00+09:00").stream().map(DailyReview::date).toList();
		assertThat(dates).hasSize(56).isSorted().doesNotHaveDuplicates()
				.startsWith(LocalDate.of(2026, 11, 3))
				.endsWith(LocalDate.of(2026, 12, 28));
	}

	@Test
	@DisplayName("카드를 넘긴 횟수를 UTC 날짜가 아니라 한국 날짜로 센다. 56일보다 오래된 것은 세지 않는다")
	void countByKoreaDate() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");
		for (String time : List.of("2026-11-02T23:59+09:00", "2026-11-03T00:00+09:00", "2026-12-27T23:59+09:00",
				"2026-12-28T00:00+09:00", "2026-12-28T23:59+09:00")) {
			reviewService.review(myUserId(), new ReviewRequest((long) id, ReviewResult.PASS), toInstant(time));
		}

		List<DailyReview> grass = grassAt("2026-12-28T23:59+09:00");

		assertThat(grass.stream().filter(day -> day.count() > 0)).containsExactly(
				new DailyReview(LocalDate.of(2026, 11, 3), 1),
				new DailyReview(LocalDate.of(2026, 12, 27), 1),
				new DailyReview(LocalDate.of(2026, 12, 28), 2));
	}

	@Test
	@DisplayName("새벽 0시 10분에 부르면 UTC로는 어제여도 마지막 칸이 오늘이다")
	void afterMidnight() {
		signup("me@example.com");

		assertThat(grassAt("2026-12-29T00:10+09:00").getLast().date()).isEqualTo(LocalDate.of(2026, 12, 29));
	}

	@Test
	@DisplayName("같은 카드를 여러 번 넘기면 넘긴 만큼 세고, 별 체크는 세지 않는다. 표현을 지워도 잔디는 그대로다")
	void whatCounts() {
		TestBrowser browser = signup("me@example.com");
		int id = createExpression(browser, "WORD", "rusty");
		for (ReviewResult result : ReviewResult.values()) {
			browser.post("/api/reviews", """
					{ "expressionId": %d, "result": "%s" }
					""".formatted(id, result)).expectStatus().isOk();
		}
		browser.post("/api/expressions/checks", """
				{ "expressionIds": [%d] }
				""".formatted(id)).expectStatus().isOk();
		assertThat(totalCount(browser)).isEqualTo(3);

		browser.delete("/api/expressions/" + id).expectStatus().isNoContent();
		assertThat(totalCount(browser)).isEqualTo(3);
	}

	// 오늘의 문장과 표현

	@Test
	@DisplayName("오늘의 문장에는 문장만, 오늘의 표현에는 나머지 종류만 3개씩 나온다")
	void picks() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 4; i++) {
			createExpression(browser, "SENTENCE", "Sentence " + i);
		}
		createExpression(browser, "WORD", "word");
		createExpression(browser, "PHRASAL_VERB", "phrasal verb");
		createExpression(browser, "CHUNK", "chunk");

		String home = bodyOf(browser.get("/api/home"), 200);

		assertThat(readStrings(home, "$.sentences[*].textEn")).hasSize(3).doesNotHaveDuplicates()
				.isSubsetOf("Sentence 1", "Sentence 2", "Sentence 3", "Sentence 4");
		assertThat(readStrings(home, "$.expressions[*].textEn"))
				.containsExactlyInAnyOrder("word", "phrasal verb", "chunk");
		assertThat(readStrings(home, "$.expressions[*].meaningKo")).containsOnly("뜻");
	}

	@Test
	@DisplayName("오늘의 표현은 하루 동안 그대로이고, 날이 바뀌면 다른 것이 나온다")
	void picksOfDay() {
		TestBrowser browser = signup("me@example.com");
		for (int i = 1; i <= 20; i++) {
			createExpression(browser, "WORD", "word " + i);
		}

		assertThat(picksAt("2026-12-28T00:00+09:00")).hasSize(3).isEqualTo(picksAt("2026-12-28T23:59+09:00"));

		// 20개에서 3개를 고르니 이틀 연속 같을 수도 있다. 열흘 치를 모아서 대부분 다른지 본다.
		Set<List<String>> picksOfTenDays = new HashSet<>();
		for (int day = 10; day < 20; day++) {
			picksOfTenDays.add(picksAt("2026-12-" + day + "T12:00+09:00"));
		}
		assertThat(picksOfTenDays).hasSizeGreaterThan(7);
	}

	// 최근 본 지문

	@Test
	@DisplayName("최근에 본 지문 3개를 준다. 아직 열지 않은 지문은 만든 때로 줄을 세운다")
	void recentScripts() {
		TestBrowser browser = signup("me@example.com");
		int a = createScript(browser, "A");
		createScript(browser, "B");
		int c = createScript(browser, "C");
		browser.get("/api/scripts/" + c).expectStatus().isOk();
		browser.get("/api/scripts/" + a).expectStatus().isOk();
		createScript(browser, "D");

		assertThat(readStrings(bodyOf(browser.get("/api/home"), 200), "$.scripts[*].title"))
				.containsExactly("D", "A", "C");
	}

	// 내 데이터

	@Test
	@DisplayName("남의 기록, 표현, 지문은 나오지 않는다")
	void onlyMine() {
		TestBrowser other = signup("other@example.com");
		createScript(other, "남의 지문");
		createExpression(other, "SENTENCE", "Not yours.");
		int id = createExpression(other, "WORD", "theirs");
		other.post("/api/reviews", """
				{ "expressionId": %d, "result": "KNOWN" }
				""".formatted(id)).expectStatus().isOk();

		TestBrowser me = signup("me@example.com");

		String home = bodyOf(me.get("/api/home"), 200);
		assertThat(totalCount(me)).isZero();
		assertThat(readInts(home, "$.sentences")).isEmpty();
		assertThat(readInts(home, "$.expressions")).isEmpty();
		assertThat(readInts(home, "$.scripts")).isEmpty();
	}

	@Test
	@DisplayName("로그인하지 않으면 401이다")
	void loginRequired() {
		openApp().get("/api/home").expectStatus().isUnauthorized();
	}

	/** 정한 시간에 부른 잔디. */
	private List<DailyReview> grassAt(String time) {
		return homeService.getHome(myUserId(), toInstant(time)).dailyReviews();
	}

	/** 정한 시간에 부른 오늘의 표현. */
	private List<String> picksAt(String time) {
		return homeService.getHome(myUserId(), toInstant(time)).expressions().stream()
				.map(HomeExpression::textEn).toList();
	}

	/** 56일의 잔디를 모두 더한 값. */
	private int totalCount(TestBrowser browser) {
		return readInts(bodyOf(browser.get("/api/home"), 200), "$.dailyReviews[*].count").stream()
				.mapToInt(Integer::intValue).sum();
	}

	/** 유저가 한 명일 때 쓴다. */
	private Long myUserId() {
		return jdbc.queryForObject("select id from users", Long.class);
	}

	private static Instant toInstant(String time) {
		return OffsetDateTime.parse(time).toInstant();
	}

}
