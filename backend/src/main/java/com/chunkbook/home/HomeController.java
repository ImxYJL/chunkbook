package com.chunkbook.home;

import java.time.Instant;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chunkbook.auth.LoginUser;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
public class HomeController {

	private final HomeService homeService;

	@GetMapping
	public HomeResponse getHome(@AuthenticationPrincipal LoginUser loginUser) {
		return homeService.getHome(loginUser.getId(), Instant.now());
	}

}
