package com.chunkbook.script;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.chunkbook.auth.LoginUser;
import com.chunkbook.common.PageResponse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/scripts")
@RequiredArgsConstructor
public class ScriptController {

	private final ScriptService scriptService;

	@GetMapping
	public PageResponse<ScriptListItem> getScripts(@AuthenticationPrincipal LoginUser loginUser,
			@RequestParam(required = false) Long tagId,
			@RequestParam(required = false) Long cursor,
			@RequestParam(defaultValue = "20") @Min(1) @Max(100) int limit) {
		return scriptService.getScripts(loginUser.getId(), tagId, cursor, limit);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ScriptResponse createScript(@AuthenticationPrincipal LoginUser loginUser,
			@Valid @RequestBody ScriptRequest request) {
		return scriptService.createScript(loginUser.getId(), request);
	}

	@GetMapping("/{id}")
	public ScriptResponse getScript(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id) {
		return scriptService.getScript(loginUser.getId(), id);
	}

	@PutMapping("/{id}")
	public ScriptResponse updateScript(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id,
			@Valid @RequestBody ScriptRequest request) {
		return scriptService.updateScript(loginUser.getId(), id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteScript(@AuthenticationPrincipal LoginUser loginUser, @PathVariable Long id) {
		scriptService.deleteScript(loginUser.getId(), id);
	}

}
