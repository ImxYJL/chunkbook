package com.chunkbook.expression;

import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.chunkbook.auth.LoginUser;
import com.chunkbook.common.PageResponse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/expressions")
@RequiredArgsConstructor
public class ExpressionController {

	private final ExpressionService expressionService;

	@GetMapping
	public PageResponse<ExpressionListItem> getExpressions(@AuthenticationPrincipal LoginUser loginUser,
			@RequestParam(required = false) Long scriptId,
			@RequestParam(defaultValue = "false") boolean withoutScript,
			@RequestParam(required = false) Set<ExpressionType> types,
			@RequestParam(defaultValue = "0") @Min(0) int minCheck,
			@RequestParam(defaultValue = "1") @Min(Expression.MIN_IMPORTANCE) @Max(Expression.MAX_IMPORTANCE) int minImportance,
			@RequestParam(required = false) Long cursor,
			@RequestParam(defaultValue = "20") @Min(1) @Max(100) int limit) {
		return expressionService.getExpressions(
				loginUser.getId(), scriptId, withoutScript, types, minCheck, minImportance, cursor, limit);
	}

	/** 새로 만들었으면 201, 이미 있던 표현에 합쳤으면 200이다. */
	@PostMapping
	public ResponseEntity<SaveExpressionResponse> saveExpression(@AuthenticationPrincipal LoginUser loginUser,
			@Valid @RequestBody SaveExpressionRequest request) {
		SaveExpressionResponse response = expressionService.saveExpression(loginUser.getId(), request);
		return ResponseEntity.status(response.merged() ? HttpStatus.OK : HttpStatus.CREATED).body(response);
	}

	/** 여러 개를 한 번에 저장한다. 새로 만든 것과 합친 것이 섞일 수 있어서 상태 코드는 늘 200이다. */
	@PostMapping("/bulk")
	public BulkSaveResponse saveExpressions(@AuthenticationPrincipal LoginUser loginUser,
			@Valid @RequestBody BulkSaveRequest request) {
		return expressionService.saveExpressions(loginUser.getId(), request.expressions());
	}

	@GetMapping("/{id}")
	public ExpressionResponse getExpression(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id) {
		return expressionService.getExpression(loginUser.getId(), id);
	}

	@PutMapping("/{id}")
	public ExpressionResponse updateExpression(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id,
			@Valid @RequestBody UpdateExpressionRequest request) {
		return expressionService.updateExpression(loginUser.getId(), id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteExpression(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id) {
		expressionService.deleteExpression(loginUser.getId(), id);
	}

	@PostMapping("/checks")
	public CheckResponse checkExpressions(@AuthenticationPrincipal LoginUser loginUser,
			@Valid @RequestBody CheckRequest request) {
		return expressionService.checkExpressions(loginUser.getId(), request.expressionIds());
	}

}
