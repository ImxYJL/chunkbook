package com.chunkbook.expression;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chunkbook.common.ApiException;
import com.chunkbook.common.ErrorCode;
import com.chunkbook.common.PageResponse;
import com.chunkbook.review.ReviewLog;
import com.chunkbook.review.ReviewLogRepository;
import com.chunkbook.review.ReviewResult;
import com.chunkbook.review.ReviewSource;
import com.chunkbook.script.Script;
import com.chunkbook.script.ScriptRepository;
import com.chunkbook.user.User;
import com.chunkbook.user.UserRepository;

import lombok.RequiredArgsConstructor;

/**
 * 표현을 바꾸는 메서드는 모두 유저 행부터 잠근다(findWithLockById). 한 유저의 요청이 겹치면 차례대로 처리된다.
 * 잠그지 않으면 저장 버튼을 빠르게 두 번 눌렀을 때 둘 다 "아직 없는 표현"이라고 보고 새로 만들려고 한다.
 */
@Service
@RequiredArgsConstructor
public class ExpressionService {

	private final ExpressionRepository expressionRepository;
	private final ScriptRepository scriptRepository;
	private final ReviewLogRepository reviewLogRepository;
	private final UserRepository userRepository;

	/** cursor는 앞 쪽의 마지막 표현 id다. 첫 쪽이면 null이다. types가 null이면 모든 종류를 준다. */
	@Transactional(readOnly = true)
	public PageResponse<ExpressionListItem> getExpressions(Long userId, Long scriptId, boolean withoutScript,
			Set<ExpressionType> types, int minCheck, int minImportance, Long cursor, int limit) {
		if (scriptId != null && withoutScript) {
			throw new ApiException("withoutScript", "scriptId와 같이 쓸 수 없어요.");
		}

		long beforeId = cursor == null ? Long.MAX_VALUE : cursor;
		List<ExpressionListItem> expressions = expressionRepository.findListItems(userId, scriptId, withoutScript,
				ExpressionType.orAll(types), minCheck, minImportance, beforeId, Limit.of(limit + 1));
		return PageResponse.of(expressions, limit, ExpressionListItem::id);
	}

	@Transactional(readOnly = true)
	public ExpressionResponse getExpression(Long userId, Long expressionId) {
		return ExpressionResponse.from(findMyExpression(userId, expressionId));
	}

	@Transactional
	public SaveExpressionResponse saveExpression(Long userId, SaveExpressionRequest request) {
		validate(request, "");

		User user = userRepository.findWithLockById(userId).orElseThrow();
		return save(user, request);
	}

	/** 보낸 순서대로 저장한다. 하나라도 저장할 수 없으면 예외가 나고, 앞에서 저장한 것도 모두 취소된다(롤백). */
	@Transactional
	public BulkSaveResponse saveExpressions(Long userId, List<SaveExpressionRequest> requests) {
		for (int i = 0; i < requests.size(); i++) {
			validate(requests.get(i), "expressions[" + i + "].");
		}

		User user = userRepository.findWithLockById(userId).orElseThrow();
		List<SaveExpressionResponse> items = new ArrayList<>();
		for (SaveExpressionRequest request : requests) {
			items.add(save(user, request));
		}
		return new BulkSaveResponse(items);
	}

	/** 새 표현이면 만들고, 이미 있는 표현이면 문장을 더한다. */
	private SaveExpressionResponse save(User user, SaveExpressionRequest request) {
		Script script = request.scriptId() == null ? null : findMyScript(user.getId(), request.scriptId());

		Optional<Expression> saved = expressionRepository.findSame(user.getId(), request.textEn());
		Expression expression = saved.orElseGet(() -> new Expression(
				user, request.type(), request.phrasalKind(), request.textEn(), request.meaningKo()));
		expression.raiseImportance(request.importance());
		if (request.sourceEn() != null) {
			expression.addSource(request.sourceEn(), request.sourceKo(), script);
		}
		for (ExampleRequest example : request.examples()) {
			expression.addExampleIfAbsent(example.en(), example.ko());
		}

		if (saved.isEmpty()) {
			expressionRepository.save(expression);
		}
		// 새 예문의 id는 DB에 저장할 때 생긴다. 응답에 담으려고 지금 저장한다.
		expressionRepository.flush();
		return new SaveExpressionResponse(saved.isPresent(), ExpressionResponse.from(expression));
	}

	@Transactional
	public ExpressionResponse updateExpression(Long userId, Long expressionId, UpdateExpressionRequest request) {
		validatePhrasalKind(request.type(), request.phrasalKind(), "");
		validateHasSentence(request.sourceEn(), request.examples(), "");

		userRepository.findWithLockById(userId);
		Expression expression = findMyExpression(userId, expressionId);
		if (expression.getSourceEn() != null && request.sourceEn() == null) {
			throw new ApiException("sourceEn", "출처 문장은 비울 수 없어요.");
		}
		Optional<Expression> same = expressionRepository.findSame(userId, request.textEn());
		if (same.isPresent() && !same.get().getId().equals(expressionId)) {
			throw new ApiException(ErrorCode.EXPRESSION_DUPLICATED);
		}

		expression.edit(request.type(), request.phrasalKind(), request.textEn(), request.meaningKo(),
				request.importance(), request.sourceEn(), request.sourceKo());
		updateExamples(expression, request.examples());
		changeCheckCount(expression, request.checkCount());

		// updatedAt과 새 예문의 id를 응답에 담으려고 지금 저장한다.
		expressionRepository.flush();
		return ExpressionResponse.from(expression);
	}

	/** 예문은 같이 지워지고(cascade), 복습 기록은 표현 연결만 끊긴 채 남는다(DB의 on delete set null). */
	@Transactional
	public void deleteExpression(Long userId, Long expressionId) {
		userRepository.findWithLockById(userId);
		expressionRepository.delete(findMyExpression(userId, expressionId));
	}

	/** 단어장의 별 체크. 고른 표현마다 별을 하나씩 붙인다. */
	@Transactional
	public CheckResponse checkExpressions(Long userId, Set<Long> expressionIds) {
		userRepository.findWithLockById(userId);
		List<Expression> expressions = expressionRepository.findByIdInAndUserIdOrderById(expressionIds, userId);
		if (expressions.size() != expressionIds.size()) {
			throw new ApiException(ErrorCode.NOT_FOUND);
		}

		for (Expression expression : expressions) {
			changeCheckCount(expression, expression.getCheckCount() + 1);
		}
		return CheckResponse.from(expressions);
	}

	/** 별 개수를 바꾸고 별 체크 기록도 맞춘다. 늘어난 만큼 남기고, 줄어든 만큼 최근 것부터 지운다. */
	private void changeCheckCount(Expression expression, int checkCount) {
		int difference = checkCount - expression.getCheckCount();
		for (int i = 0; i < difference; i++) {
			reviewLogRepository.save(
					new ReviewLog(expression, ReviewResult.UNKNOWN, ReviewSource.CHECK, Instant.now()));
		}
		if (difference < 0) {
			reviewLogRepository.deleteAll(reviewLogRepository.findByExpressionIdAndSourceOrderByIdDesc(
					expression.getId(), ReviewSource.CHECK, Limit.of(-difference)));
		}
		expression.changeCheckCount(checkCount);
	}

	/** 예문을 보낸 목록과 똑같이 맞춘다. id가 있으면 고치고, 없으면 더하고, 목록에서 빠진 예문은 지운다. */
	private void updateExamples(Expression expression, List<ExampleRequest> requests) {
		Map<Long, Example> examples = expression.getExamples().stream()
				.collect(Collectors.toMap(Example::getId, Function.identity()));
		Set<Long> keptIds = requests.stream()
				.map(ExampleRequest::id)
				.filter(id -> id != null)
				.collect(Collectors.toSet());
		if (!examples.keySet().containsAll(keptIds)) {
			throw new ApiException(ErrorCode.NOT_FOUND);
		}

		expression.getExamples().removeIf(example -> !keptIds.contains(example.getId()));
		for (ExampleRequest request : requests) {
			if (request.id() == null) {
				expression.addExample(request.en(), request.ko(), null);
			} else {
				examples.get(request.id()).edit(request.en(), request.ko());
			}
		}
	}

	/** prefix는 에러에 적을 칸 이름 앞에 붙는다. 여러 개를 저장할 때 몇 번째인지 알려 준다. */
	private void validate(SaveExpressionRequest request, String prefix) {
		if (request.scriptId() != null && request.sourceEn() == null) {
			throw new ApiException(prefix + "sourceEn", "지문에서 저장할 때는 출처 문장이 필요해요.");
		}
		validatePhrasalKind(request.type(), request.phrasalKind(), prefix);
		validateHasSentence(request.sourceEn(), request.examples(), prefix);
	}

	private void validatePhrasalKind(ExpressionType type, PhrasalKind phrasalKind, String prefix) {
		if (phrasalKind != null && type != ExpressionType.PHRASAL_VERB) {
			throw new ApiException(prefix + "phrasalKind", "구동사일 때만 고를 수 있어요.");
		}
	}

	private void validateHasSentence(String sourceEn, List<ExampleRequest> examples, String prefix) {
		if (sourceEn == null && examples.isEmpty()) {
			throw new ApiException(prefix + "examples", "예문을 하나는 입력해 주세요.");
		}
	}

	/** 남의 표현이면 없는 표현과 똑같이 404로 답한다. */
	private Expression findMyExpression(Long userId, Long expressionId) {
		return expressionRepository.findByIdAndUserId(expressionId, userId)
				.orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
	}

	private Script findMyScript(Long userId, Long scriptId) {
		return scriptRepository.findByIdAndUserId(scriptId, userId)
				.orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
	}

}
