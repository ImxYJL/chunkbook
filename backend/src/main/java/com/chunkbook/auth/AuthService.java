package com.chunkbook.auth;

import java.nio.charset.StandardCharsets;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chunkbook.common.ApiException;
import com.chunkbook.common.ErrorCode;
import com.chunkbook.user.User;
import com.chunkbook.user.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

	/** BCrypt가 받을 수 있는 최대 길이. */
	private static final int PASSWORD_MAX_BYTES = 72;

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final AuthenticationManager authenticationManager;

	@Transactional
	public void signup(SignupRequest request) {
		if (request.password().getBytes(StandardCharsets.UTF_8).length > PASSWORD_MAX_BYTES) {
			throw new ApiException("password", "비밀번호가 너무 길어요. 영어와 숫자는 72자, 한글은 24자까지 쓸 수 있어요.");
		}
		if (userRepository.existsByEmail(request.email())) {
			throw new ApiException(ErrorCode.EMAIL_TAKEN);
		}

		User user = new User(request.email(), passwordEncoder.encode(request.password()), request.name());
		try {
			userRepository.save(user);
		} catch (DataIntegrityViolationException e) {
			// 같은 이메일로 거의 동시에 가입하면 둘 다 위의 검사를 통과한다. 그때는 DB의 unique 제약이 막아 준다.
			throw new ApiException(ErrorCode.EMAIL_TAKEN);
		}
	}

	/** 이메일과 비밀번호를 확인한다. 가입한 이메일인지 알 수 없게, 무엇이 틀렸는지는 알려 주지 않는다. */
	public Authentication authenticate(String email, String password) {
		try {
			return authenticationManager
					.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email, password));
		} catch (BadCredentialsException e) {
			throw new ApiException(ErrorCode.LOGIN_FAILED);
		}
	}

	@Transactional(readOnly = true)
	public MeResponse getMe(Long userId) {
		// 로그인한 뒤에 유저가 지워졌을 수 있다. 그때는 다시 로그인하게 한다.
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ApiException(ErrorCode.UNAUTHENTICATED));
		return MeResponse.from(user);
	}

}
