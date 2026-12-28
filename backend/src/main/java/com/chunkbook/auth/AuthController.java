package com.chunkbook.auth;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** 로그아웃은 여기에 없다. SecurityConfig의 logout 설정이 처리한다. */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

	private final AuthService authService;
	private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

	@PostMapping("/signup")
	@ResponseStatus(HttpStatus.CREATED)
	public MeResponse signup(@Valid @RequestBody SignupRequest signupRequest, HttpServletRequest request,
			HttpServletResponse response) {
		authService.signup(signupRequest);
		return startSession(signupRequest.email(), signupRequest.password(), request, response);
	}

	@PostMapping("/login")
	public MeResponse login(@Valid @RequestBody LoginRequest loginRequest, HttpServletRequest request,
			HttpServletResponse response) {
		return startSession(loginRequest.email(), loginRequest.password(), request, response);
	}

	@GetMapping("/me")
	public MeResponse getMe(@AuthenticationPrincipal LoginUser loginUser) {
		return authService.getMe(loginUser.getId());
	}

	private MeResponse startSession(String email, String password, HttpServletRequest request,
			HttpServletResponse response) {
		Authentication authentication = authService.authenticate(email, password);

		// 쓰던 세션이 있으면 id를 새로 받는다. 남이 이 브라우저에 미리 심어 둔 세션 id로 로그인되면,
		// 그 id를 아는 사람도 같이 로그인된 셈이 되기 때문이다(세션 고정 공격).
		if (request.getSession(false) != null) {
			request.changeSessionId();
		}

		// "이 세션은 이 유저"라고 저장한다. 다음 요청부터는 Spring Security가 세션을 보고 유저를 알아본다.
		SecurityContext context = SecurityContextHolder.createEmptyContext();
		context.setAuthentication(authentication);
		SecurityContextHolder.setContext(context);
		securityContextRepository.saveContext(context, request, response);

		LoginUser loginUser = (LoginUser) authentication.getPrincipal();
		return authService.getMe(loginUser.getId());
	}

}
