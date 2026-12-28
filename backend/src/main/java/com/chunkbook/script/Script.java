package com.chunkbook.script;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.chunkbook.tag.Tag;
import com.chunkbook.user.User;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 지문. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Script {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	private User user;

	private String title;

	private String emoji;

	private String bodyMd;

	private String translationKo;

	/** 지문과 태그를 잇는 script_tag 테이블은 엔티티를 만들지 않는다. 이 목록에 넣고 빼면 JPA가 그 테이블에 반영한다. */
	@ManyToMany
	@JoinTable(name = "script_tag",
			joinColumns = @JoinColumn(name = "script_id"),
			inverseJoinColumns = @JoinColumn(name = "tag_id"))
	private Set<Tag> tags = new HashSet<>();

	private Instant lastViewedAt;

	@CreationTimestamp
	private Instant createdAt;

	@UpdateTimestamp
	private Instant updatedAt;

	public Script(User user, String title, String emoji, String bodyMd, String translationKo) {
		this.user = user;
		this.title = title;
		this.emoji = emoji;
		this.bodyMd = bodyMd;
		this.translationKo = translationKo;
	}

	public void edit(String title, String emoji, String bodyMd, String translationKo) {
		this.title = title;
		this.emoji = emoji;
		this.bodyMd = bodyMd;
		this.translationKo = translationKo;
	}

	/** 태그를 받은 목록과 똑같이 맞춘다. 통째로 바꿔 끼우면 JPA가 전부 지우고 다시 넣으므로, 다른 것만 빼고 넣는다. */
	public void changeTags(Set<Tag> tags) {
		this.tags.retainAll(tags);
		this.tags.addAll(tags);
	}

}
