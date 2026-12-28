package com.chunkbook.review;

import java.time.Instant;
import java.util.Set;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.chunkbook.auth.LoginUser;
import com.chunkbook.expression.ExpressionType;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

	private final ReviewService reviewService;

	@GetMapping("/counts")
	public ReviewCountsResponse getCounts(@AuthenticationPrincipal LoginUser loginUser,
			@RequestParam(required = false) Set<ExpressionType> types,
			@RequestParam(defaultValue = "2") @Min(0) int minCheck) {
		return reviewService.getCounts(loginUser.getId(), types, minCheck, Instant.now());
	}

	@GetMapping("/cards")
	public ReviewCardsResponse getCards(@AuthenticationPrincipal LoginUser loginUser,
			@RequestParam CardPool pool,
			@RequestParam(required = false) @Size(max = 100) Set<Long> scriptIds,
			@RequestParam(defaultValue = "2") @Min(0) int minCheck,
			@RequestParam(required = false) Set<ExpressionType> types) {
		return reviewService.getCards(loginUser.getId(), pool, scriptIds, minCheck, types, Instant.now());
	}

	@PostMapping
	public ReviewResponse review(@AuthenticationPrincipal LoginUser loginUser,
			@Valid @RequestBody ReviewRequest request) {
		return reviewService.review(loginUser.getId(), request, Instant.now());
	}

}
