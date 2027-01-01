package com.chunkbook.memo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateMemoRequest(
		@NotBlank(message = "메모를 입력해 주세요.")
		@Size(max = 5_000, message = "메모는 5,000자까지 쓸 수 있어요.")
		String contentMd) {

}
