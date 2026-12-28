package com.chunkbook.common;

import java.util.List;

import com.chunkbook.common.ErrorResponse.InvalidField;

import lombok.Getter;

/** 요청을 정해진 에러로 끝낼 때 던진다. 응답은 GlobalExceptionHandler가 만든다. */
@Getter
public class ApiException extends RuntimeException {

	private final ErrorCode errorCode;
	private final List<InvalidField> fieldErrors;

	public ApiException(ErrorCode errorCode) {
		super(errorCode.name());
		this.errorCode = errorCode;
		this.fieldErrors = List.of();
	}

	/** Bean Validation으로 검사하기 어려운 입력 규칙에 걸렸을 때 쓴다. */
	public ApiException(String invalidField, String message) {
		super(message);
		this.errorCode = ErrorCode.INVALID_INPUT;
		this.fieldErrors = List.of(new InvalidField(invalidField, message));
	}

}
