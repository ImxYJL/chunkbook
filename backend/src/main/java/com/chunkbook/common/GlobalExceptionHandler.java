package com.chunkbook.common;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import com.chunkbook.common.ErrorResponse.InvalidField;

/** 모든 에러를 docs/api.md에 정한 모양으로 바꾼다. */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	@ExceptionHandler
	ResponseEntity<Object> handleApiException(ApiException e) {
		return toResponse(e.getErrorCode(), e.getFieldErrors());
	}

	/** 요청 record의 @Valid 검사에 걸렸을 때. 어떤 필드가 왜 틀렸는지 같이 준다. */
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException e,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		List<InvalidField> fieldErrors = e.getFieldErrors().stream()
				.map(error -> new InvalidField(error.getField(), error.getDefaultMessage()))
				.toList();
		return toResponse(ErrorCode.INVALID_INPUT, fieldErrors);
	}

	/** 깨진 JSON, 없는 URL처럼 Spring이 알아서 던지는 나머지 에러. 상태 코드는 Spring이 정한 것을 쓴다. */
	@Override
	protected ResponseEntity<Object> handleExceptionInternal(Exception e, Object body, HttpHeaders headers,
			HttpStatusCode status, WebRequest request) {
		if (status.is5xxServerError()) {
			return handleUnexpected(e);
		}
		ErrorCode errorCode = status.value() == HttpStatus.NOT_FOUND.value() ? ErrorCode.NOT_FOUND : ErrorCode.INVALID_INPUT;
		return new ResponseEntity<>(ErrorResponse.of(errorCode, List.of()), headers, status);
	}

	/** 자세한 내용은 로그에만 남기고 유저에게는 알려 주지 않는다. */
	@ExceptionHandler
	ResponseEntity<Object> handleUnexpected(Exception e) {
		logger.error("예상하지 못한 에러", e);
		return toResponse(ErrorCode.INTERNAL_ERROR, List.of());
	}

	private ResponseEntity<Object> toResponse(ErrorCode errorCode, List<InvalidField> fieldErrors) {
		return ResponseEntity.status(errorCode.getStatus()).body(ErrorResponse.of(errorCode, fieldErrors));
	}

}
