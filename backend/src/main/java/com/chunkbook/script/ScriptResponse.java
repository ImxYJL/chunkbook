package com.chunkbook.script;

import java.time.Instant;

public record ScriptResponse(Long id, String title, String emoji, String bodyMd, String translationKo,
		Instant createdAt, Instant updatedAt) {

	public static ScriptResponse from(Script script) {
		return new ScriptResponse(script.getId(), script.getTitle(), script.getEmoji(), script.getBodyMd(),
				script.getTranslationKo(), script.getCreatedAt(), script.getUpdatedAt());
	}

}
