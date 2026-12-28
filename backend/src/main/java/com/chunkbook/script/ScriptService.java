package com.chunkbook.script;

import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chunkbook.common.ApiException;
import com.chunkbook.common.ErrorCode;
import com.chunkbook.common.PageResponse;
import com.chunkbook.expression.ExpressionRepository;
import com.chunkbook.user.User;
import com.chunkbook.user.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ScriptService {

	private final ScriptRepository scriptRepository;
	private final ExpressionRepository expressionRepository;
	private final UserRepository userRepository;

	/** cursor는 앞 쪽의 마지막 지문 id다. 첫 쪽이면 null이다. */
	@Transactional(readOnly = true)
	public PageResponse<ScriptListItem> getScripts(Long userId, Long cursor, int limit) {
		long beforeId = cursor == null ? Long.MAX_VALUE : cursor;
		List<ScriptListItem> scripts = scriptRepository.findListItems(userId, beforeId, Limit.of(limit + 1));
		return PageResponse.of(scripts, limit, ScriptListItem::id);
	}

	@Transactional
	public ScriptResponse createScript(Long userId, ScriptRequest request) {
		// 유저를 실제로 조회하지 않고 id만 아는 객체를 받는다. user_id 컬럼에 넣을 값만 있으면 된다.
		User user = userRepository.getReferenceById(userId);
		Script script = scriptRepository.save(
				new Script(user, request.title(), request.emoji(), request.bodyMd(), request.translationKo()));
		return ScriptResponse.from(script, List.of());
	}

	/** 지문을 연다. 최근 본 시간도 같이 남긴다. */
	@Transactional
	public ScriptResponse getScript(Long userId, Long scriptId) {
		Script script = findMyScript(userId, scriptId);
		scriptRepository.updateLastViewedAt(scriptId, Instant.now());
		return ScriptResponse.from(script, expressionRepository.findByScript(userId, scriptId));
	}

	@Transactional
	public ScriptResponse updateScript(Long userId, Long scriptId, ScriptRequest request) {
		Script script = findMyScript(userId, scriptId);
		script.edit(request.title(), request.emoji(), request.bodyMd(), request.translationKo());

		// updatedAt은 DB에 저장할 때 바뀐다. 응답에 바뀐 시간을 담으려고 지금 저장한다.
		scriptRepository.flush();
		return ScriptResponse.from(script, expressionRepository.findByScript(userId, scriptId));
	}

	/** 이 지문에서 저장한 표현과 예문은 남고 연결만 끊긴다. DB의 on delete set null이 한다. */
	@Transactional
	public void deleteScript(Long userId, Long scriptId) {
		scriptRepository.delete(findMyScript(userId, scriptId));
	}

	/** 남의 지문이면 없는 지문과 똑같이 404로 답한다. */
	private Script findMyScript(Long userId, Long scriptId) {
		return scriptRepository.findByIdAndUserId(scriptId, userId)
				.orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
	}

}
