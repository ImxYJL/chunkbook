package com.chunkbook.auth;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.web.servlet.HandlerExceptionResolver;

import com.chunkbook.common.ApiException;
import com.chunkbook.common.ErrorCode;

import jakarta.servlet.DispatcherType;

/** 모든 요청은 Controller에 닿기 전에 여기서 정한 검사를 거친다. */
@Configuration
public class SecurityConfig {

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http,
			@Qualifier("handlerExceptionResolver") HandlerExceptionResolver exceptionResolver) {
		return http
				.authorizeHttpRequests(authorize -> authorize
						// 에러 응답을 만드는 내부 요청까지 막으면 진짜 에러 대신 401이 나간다
						.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/signup", "/api/auth/login").permitAll()
						.anyRequest().authenticated())
				// XSRF-TOKEN 쿠키를 주고, 쓰기 요청의 X-XSRF-TOKEN 헤더와 비교한다
				.csrf(csrf -> csrf.spa())
				// 로그인하지 않은 요청을 세션에 기억해 두는 기능. 로그인 페이지로 옮겨 주는 서버가 아니라서 필요 없고,
				// 켜 두면 아무나 부를 때마다 DB에 세션이 쌓인다
				.requestCache(requestCache -> requestCache.disable())
				.logout(logout -> logout
						.logoutUrl("/api/auth/logout")
						.logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
				// 여기서 막힌 요청은 Controller까지 가지 않는다. 그래도 에러 응답은 GlobalExceptionHandler가 만들게 넘긴다
				.exceptionHandling(exceptionHandling -> exceptionHandling
						.authenticationEntryPoint((request, response, e) -> exceptionResolver
								.resolveException(request, response, null, new ApiException(ErrorCode.UNAUTHENTICATED)))
						.accessDeniedHandler((request, response, e) -> exceptionResolver
								.resolveException(request, response, null, new ApiException(ErrorCode.FORBIDDEN))))
				.build();
	}

	/** 비밀번호를 BCrypt로 바꾸고, 앞에 {bcrypt}를 붙인다. 나중에 다른 방식으로 바꿔도 예전 비밀번호를 읽을 수 있다. */
	@Bean
	PasswordEncoder passwordEncoder() {
		return PasswordEncoderFactories.createDelegatingPasswordEncoder();
	}

	/** 이메일과 비밀번호를 확인하는 곳. AuthService에서 쓰려고 꺼내 둔다. */
	@Bean
	AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) {
		return configuration.getAuthenticationManager();
	}

}
