package com.chunkbook.tag;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chunkbook.user.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TagService {

	private final TagRepository tagRepository;

	@Transactional(readOnly = true)
	public TagsResponse getTags(Long userId) {
		return new TagsResponse(tagRepository.findInUse(userId).stream().map(TagResponse::from).toList());
	}

	/**
	 * 이름으로 태그를 찾고, 없으면 만든다. 대소문자만 다르면 같은 태그이고, 이름은 방금 적은 것으로 바꾼다.
	 * 두 요청이 같은 태그를 동시에 만들지 않도록, 부르기 전에 유저 행을 잠가야 한다(findWithLockById).
	 */
	@Transactional
	public Set<Tag> findOrCreateTags(User user, List<String> names) {
		Set<Tag> tags = new HashSet<>();
		for (String name : names) {
			Tag tag = tagRepository.findSame(user.getId(), name)
					.orElseGet(() -> tagRepository.save(new Tag(user, name)));
			tag.rename(name);
			tags.add(tag);
		}
		return tags;
	}

}
