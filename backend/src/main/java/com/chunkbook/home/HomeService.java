package com.chunkbook.home;

import static java.util.stream.Collectors.toMap;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chunkbook.common.KoreaDate;
import com.chunkbook.expression.ExpressionRepository;
import com.chunkbook.expression.ExpressionType;
import com.chunkbook.home.HomeResponse.HomeExpression;
import com.chunkbook.home.HomeResponse.HomeScript;
import com.chunkbook.review.DailyReview;
import com.chunkbook.review.ReviewLogRepository;
import com.chunkbook.script.ScriptRepository;

import lombok.RequiredArgsConstructor;

/** 홈 화면에 필요한 것을 여러 기능에서 모은다. 지금 시간(now)은 ReviewService처럼 Controller에서 받는다. */
@Service
@RequiredArgsConstructor
public class HomeService {

	/** 잔디로 보여 줄 날수. */
	private static final int GRASS_DAYS = 56;

	/** 오늘의 문장, 오늘의 표현, 최근 본 지문을 몇 개씩 보여 줄지. */
	private static final Limit ITEM_LIMIT = Limit.of(3);

	private final ReviewLogRepository reviewLogRepository;
	private final ExpressionRepository expressionRepository;
	private final ScriptRepository scriptRepository;

	@Transactional(readOnly = true)
	public HomeResponse getHome(Long userId, Instant now) {
		LocalDate today = KoreaDate.at(now);

		return new HomeResponse(
				getDailyReviews(userId, today),
				pickExpressions(userId, today, Set.of(ExpressionType.SENTENCE)),
				pickExpressions(userId, today,
						Set.of(ExpressionType.WORD, ExpressionType.PHRASAL_VERB, ExpressionType.CHUNK)),
				scriptRepository.findRecentlyViewed(userId, ITEM_LIMIT).stream().map(HomeScript::from).toList());
	}

	/** 오늘까지의 잔디를 날짜순으로 준다. 한 번도 넘기지 않은 날은 0으로 채운다. */
	private List<DailyReview> getDailyReviews(Long userId, LocalDate today) {
		LocalDate firstDay = today.minusDays(GRASS_DAYS - 1);
		Map<LocalDate, Long> counts = reviewLogRepository.countDaily(userId, KoreaDate.startOf(firstDay)).stream()
				.collect(toMap(DailyReview::date, DailyReview::count));

		return firstDay.datesUntil(today.plusDays(1))
				.map(date -> new DailyReview(date, counts.getOrDefault(date, 0L)))
				.toList();
	}

	private List<HomeExpression> pickExpressions(Long userId, LocalDate today, Set<ExpressionType> types) {
		return expressionRepository.findPicksOfDay(userId, types, today.toString(), ITEM_LIMIT).stream()
				.map(HomeExpression::from)
				.toList();
	}

}
