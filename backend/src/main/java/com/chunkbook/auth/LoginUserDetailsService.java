package com.chunkbook.auth;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.chunkbook.user.UserRepository;

import lombok.RequiredArgsConstructor;

/** 로그인할 때 Spring Security가 유저를 찾는 곳. 비밀번호 비교는 Spring Security가 한다. */
@Service
@RequiredArgsConstructor
public class LoginUserDetailsService implements UserDetailsService {

	private final UserRepository userRepository;

	@Override
	public UserDetails loadUserByUsername(String email) {
		return userRepository.findByEmail(email)
				.map(LoginUser::new)
				.orElseThrow(() -> new UsernameNotFoundException("가입하지 않은 이메일"));
	}

}
