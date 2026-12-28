package com.chunkbook.auth;

import com.chunkbook.common.TextUtils;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SignupRequest(
		@NotBlank(message = "이름을 입력해 주세요.")
		@Size(max = 50, message = "이름은 50자까지 쓸 수 있어요.")
		String name,

		@NotBlank(message = "이메일을 입력해 주세요.")
		@Email(message = "이메일 형식이 맞지 않아요.")
		@Size(max = 100, message = "이메일은 100자까지 쓸 수 있어요.")
		String email,

		@NotNull(message = "비밀번호를 입력해 주세요.")
		@Size(min = 8, message = "비밀번호는 8자 이상이어야 해요.")
		String password) {

	/** 위의 검사보다 먼저 실행된다. 비밀번호는 받은 그대로 둔다. */
	public SignupRequest {
		name = TextUtils.stripToNull(name);
		email = LoginRequest.normalizeEmail(email);
	}

}
