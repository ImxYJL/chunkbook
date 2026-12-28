package com.chunkbook.script;

import java.time.Instant;

public record ScriptListItem(Long id, String title, String emoji, long expressionCount, Instant createdAt) {
}
