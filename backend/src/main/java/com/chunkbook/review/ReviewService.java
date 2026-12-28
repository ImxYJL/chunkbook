package com.chunkbook.review;

import java.time.Instant;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chunkbook.common.ApiException;
import com.chunkbook.common.ErrorCode;
import com.chunkbook.expression.Expression;
import com.chunkbook.expression.ExpressionRepository;
import com.chunkbook.expression.ExpressionType;
import com.chunkbook.user.UserRepository;

import lombok.RequiredArgsConstructor;

/**
 * 플래시카드로 볼 카드를 고르고, 넘긴 카드를 채점한다.
 * 지금 시간(now)은 여기서 구하지 않고 Controller에서 받는다. 그래야 테스트에서 밤 11시 50분을 넣어 볼 수 있다.
 */
@Service
@RequiredArgsConstructor
public class ReviewService {

	private static final int MAX_CARDS = 500;

	private final ReviewCardRepository reviewCardRepository;
	private final ReviewLogRepository reviewLogRepository;
	private final ExpressionRepository expressionRepository;
	private final UserRepository userRepository;

	@Transactional(readOnly = true)
	public ReviewCountsResponse getCounts(Long userId, Set<ExpressionType> types, int minCheck, Instant now) {
		return reviewCardRepository.countCards(userId, ExpressionType.orAll(types), minCheck, now);
	}

	/** scriptIds는 고른 지문으로 볼 때만, minCheck는 별이 많은 것을 볼 때만 쓴다. */
	@Transactional(readOnly = true)
	public ReviewCardsResponse getCards(Long userId, CardPool pool, Set<Long> scriptIds, int minCheck,
			Set<ExpressionType> types, Instant now) {
		if (pool == CardPool.SCRIPT && (scriptIds == null || scriptIds.isEmpty())) {
			throw new ApiException("scriptIds", "지문을 골라 주세요.");
		}

		Set<ExpressionType> wantedTypes = ExpressionType.orAll(types);
		Limit limit = Limit.of(MAX_CARDS);
		List<ReviewCard> cards = switch (pool) {
			case TODAY -> reviewCardRepository.findDue(userId, wantedTypes, now, limit);
			case ALL -> reviewCardRepository.findAll(userId, wantedTypes, limit);
			case SCRIPT -> reviewCardRepository.findByScripts(userId, wantedTypes, scriptIds, limit);
			case MARKED -> reviewCardRepository.findMarked(userId, wantedTypes, minCheck, limit);
		};
		return new ReviewCardsResponse(cards);
	}

	/** 카드 한 장을 채점하고 기록을 남긴다. 표현을 바꾸므로 다른 저장 요청처럼 유저 행부터 잠근다. */
	@Transactional
	public ReviewResponse review(Long userId, ReviewRequest request, Instant now) {
		userRepository.findWithLockById(userId);
		Expression expression = expressionRepository.findByIdAndUserId(request.expressionId(), userId)
				.orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));

		expression.review(request.result(), now);
		reviewLogRepository.save(new ReviewLog(expression, request.result(), ReviewSource.FLASHCARD, now));
		return ReviewResponse.from(expression);
	}

}
