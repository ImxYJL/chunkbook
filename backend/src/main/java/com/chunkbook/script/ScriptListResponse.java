package com.chunkbook.script;

import java.util.List;

/** 다음 쪽이 없으면 nextCursor가 null이다. */
public record ScriptListResponse(List<ScriptListItem> items, String nextCursor) {
}
