package com.chunkbook.tag;

import java.util.Collection;
import java.util.Comparator;
import java.util.List;

public record TagResponse(Long id, String name) {

	public static TagResponse from(Tag tag) {
		return new TagResponse(tag.getId(), tag.getName());
	}

	/** 지문 하나에 붙은 태그. 언제 불러도 순서가 같게, 먼저 만든 것부터 준다. */
	public static List<TagResponse> listOf(Collection<Tag> tags) {
		return tags.stream()
				.sorted(Comparator.comparing(Tag::getId))
				.map(TagResponse::from)
				.toList();
	}

}
