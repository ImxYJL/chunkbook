package com.chunkbook.auth;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.chunkbook.user.Role;
import com.chunkbook.user.User;

import lombok.Getter;

/**
 * 로그인한 유저. 세션에 저장되고, Controller에서 @AuthenticationPrincipal로 꺼내 쓴다.
 * 이름처럼 바뀔 수 있는 값은 넣지 않는다. 세션에 옛날 값이 남기 때문이다.
 */
@Getter
public class LoginUser implements UserDetails, CredentialsContainer {

	// 세션에 저장할 때 직렬화한다. 값을 고정해 두지 않으면 클래스를 조금만 고쳐도 저장된 세션을 못 읽는다.
	private static final long serialVersionUID = 1L;

	private final Long id;
	private final String email;
	private final Role role;
	private String password;

	public LoginUser(User user) {
		this.id = user.getId();
		this.email = user.getEmail();
		this.role = user.getRole();
		this.password = user.getPasswordHash();
	}

	@Override
	public String getUsername() {
		return email;
	}

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
	}

	/** 비밀번호를 확인한 뒤 Spring Security가 부른다. 비밀번호 해시가 세션에 저장되지 않게 지운다. */
	@Override
	public void eraseCredentials() {
		password = null;
	}

}
