package com.chunkbook.script;

import java.time.Instant;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.chunkbook.user.User;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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

}
