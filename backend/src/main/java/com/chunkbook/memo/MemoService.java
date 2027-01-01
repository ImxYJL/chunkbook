package com.chunkbook.memo;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chunkbook.common.ApiException;
import com.chunkbook.common.ErrorCode;
import com.chunkbook.script.Script;
import com.chunkbook.script.ScriptRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MemoService {

	private final MemoRepository memoRepository;
	private final ScriptRepository scriptRepository;

	@Transactional
	public MemoResponse createMemo(Long userId, CreateMemoRequest request) {
		Script script = scriptRepository.findByIdAndUserId(request.scriptId(), userId)
				.orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));

		Memo memo = memoRepository.save(new Memo(script, request.sentenceEn(), request.contentMd()));
		return MemoResponse.from(memo);
	}

	@Transactional
	public MemoResponse updateMemo(Long userId, Long memoId, UpdateMemoRequest request) {
		Memo memo = findMyMemo(userId, memoId);
		memo.changeContent(request.contentMd());
		return MemoResponse.from(memo);
	}

	@Transactional
	public void deleteMemo(Long userId, Long memoId) {
		memoRepository.delete(findMyMemo(userId, memoId));
	}

	/** 남의 메모면 없는 메모와 똑같이 404로 답한다. */
	private Memo findMyMemo(Long userId, Long memoId) {
		return memoRepository.findByIdAndUserId(memoId, userId)
				.orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
	}

}
