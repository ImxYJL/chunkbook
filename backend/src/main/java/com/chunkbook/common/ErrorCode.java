package com.chunkbook.common;

import org.springframework.http.HttpStatus;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** 에러 응답의 code. docs/api.md의 에러 표와 같아야 한다. */
@Getter
@RequiredArgsConstructor
public enum ErrorCode {

	INVALID_INPUT(HttpStatus.BAD_REQUEST, "입력한 값을 확인해 주세요."),
	UNAUTHENTICATED(HttpStatus.UNAUTHORIZED, "로그인이 필요해요."),
	LOGIN_FAILED(HttpStatus.UNAUTHORIZED, "이메일이나 비밀번호가 맞지 않아요."),
	FORBIDDEN(HttpStatus.FORBIDDEN, "요청을 처리하지 못했어요. 새로고침한 뒤 다시 해 주세요."),
	NOT_FOUND(HttpStatus.NOT_FOUND, "찾을 수 없어요."),
	EMAIL_TAKEN(HttpStatus.CONFLICT, "이미 가입한 이메일이에요."),
	EXPRESSION_DUPLICATED(HttpStatus.CONFLICT, "이미 저장한 표현이에요."),
	INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "문제가 생겼어요. 잠시 뒤에 다시 해 주세요.");

	private final HttpStatus status;
	private final String message;

}
