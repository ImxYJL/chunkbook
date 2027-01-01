package com.chunkbook.memo;

import java.time.Instant;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.chunkbook.script.Script;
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

/** 메모. 지문이나 지문의 한 문장에 단 설명이다. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Memo {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	private User user;

	@ManyToOne(fetch = FetchType.LAZY)
	private Script script;

	/** 메모를 단 문장. 지문 전체에 단 메모면 null이다. */
	private String sentenceEn;

	private String contentMd;

	@CreationTimestamp
	private Instant createdAt;

	@UpdateTimestamp
	private Instant updatedAt;

	public Memo(Script script, String sentenceEn, String contentMd) {
		this.user = script.getUser();
		this.script = script;
		this.sentenceEn = sentenceEn;
		this.contentMd = contentMd;
	}

	public void changeContent(String contentMd) {
		this.contentMd = contentMd;
	}

}
