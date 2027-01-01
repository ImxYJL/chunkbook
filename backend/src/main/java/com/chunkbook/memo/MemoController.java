package com.chunkbook.memo;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.chunkbook.auth.LoginUser;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/memos")
@RequiredArgsConstructor
public class MemoController {

	private final MemoService memoService;

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public MemoResponse createMemo(@AuthenticationPrincipal LoginUser loginUser,
			@Valid @RequestBody CreateMemoRequest request) {
		return memoService.createMemo(loginUser.getId(), request);
	}

	@PutMapping("/{id}")
	public MemoResponse updateMemo(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id,
			@Valid @RequestBody UpdateMemoRequest request) {
		return memoService.updateMemo(loginUser.getId(), id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteMemo(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id) {
		memoService.deleteMemo(loginUser.getId(), id);
	}

}
