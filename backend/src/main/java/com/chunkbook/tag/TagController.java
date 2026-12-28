package com.chunkbook.tag;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chunkbook.auth.LoginUser;

import lombok.RequiredArgsConstructor;

/** 태그를 만들고 붙이고 떼는 것은 지문을 저장할 때 한다(ScriptService). */
@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {

	private final TagService tagService;

	@GetMapping
	public TagsResponse getTags(@AuthenticationPrincipal LoginUser loginUser) {
		return tagService.getTags(loginUser.getId());
	}

}
