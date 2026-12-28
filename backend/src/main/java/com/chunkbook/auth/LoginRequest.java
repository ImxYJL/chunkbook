package com.chunkbook.auth;

import java.util.Locale;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

public record LoginRequest(
		@NotBlank(message = "이메일을 입력해 주세요.")
		String email,

		@NotEmpty(message = "비밀번호를 입력해 주세요.")
		String password) {

	public LoginRequest {
		email = normalizeEmail(email);
	}

	/** 앞뒤 공백을 지우고 소문자로 바꾼다. 가입할 때와 로그인할 때 똑같이 바꿔야 서로 맞는다. */
	static String normalizeEmail(String email) {
		return email == null ? null : email.strip().toLowerCase(Locale.ROOT);
	}

}
