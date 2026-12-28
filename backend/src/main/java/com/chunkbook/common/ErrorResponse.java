package com.chunkbook.common;

import java.util.List;

public record ErrorResponse(String code, String message, List<InvalidField> fieldErrors) {

	public record InvalidField(String field, String message) {
	}

	public static ErrorResponse of(ErrorCode errorCode, List<InvalidField> fieldErrors) {
		return new ErrorResponse(errorCode.name(), errorCode.getMessage(), fieldErrors);
	}

}
