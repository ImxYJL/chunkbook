package com.chunkbook.expression;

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

/** 표현의 예문. 직접 쓴 문장도 있고, 같은 표현을 다른 지문에서 또 저장해서 붙은 문장도 있다. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Example {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	private User user;

	@ManyToOne(fetch = FetchType.LAZY)
	private Expression expression;

	/** 이 문장이 나온 지문. 직접 썼거나 지문을 지웠으면 null이다. */
	@ManyToOne(fetch = FetchType.LAZY)
	private Script script;

	private String en;

	private String ko;

	@CreationTimestamp
	private Instant createdAt;

	@UpdateTimestamp
	private Instant updatedAt;

	/** 예문은 Expression의 메서드로만 더한다. */
	Example(Expression expression, String en, String ko, Script script) {
		this.user = expression.getUser();
		this.expression = expression;
		this.en = en;
		this.ko = ko;
		this.script = script;
	}

	public void edit(String en, String ko) {
		this.en = en;
		this.ko = ko;
	}

	void linkScript(Script script) {
		this.script = script;
	}

}
