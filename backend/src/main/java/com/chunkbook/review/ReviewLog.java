package com.chunkbook.review;

import java.time.Instant;

import com.chunkbook.expression.Expression;
import com.chunkbook.user.User;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 복습 기록 한 줄. 한번 남긴 기록은 고치지 않는다. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ReviewLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	private User user;

	/** 표현을 지우면 DB가 null로 바꾼다. 기록까지 지우면 지난 잔디가 바뀌기 때문이다. */
	@ManyToOne(fetch = FetchType.LAZY)
	private Expression expression;

	@Enumerated(EnumType.STRING)
	private ReviewResult result;

	@Enumerated(EnumType.STRING)
	private ReviewSource source;

	private Instant reviewedAt;

	public ReviewLog(Expression expression, ReviewResult result, ReviewSource source, Instant reviewedAt) {
		this.user = expression.getUser();
		this.expression = expression;
		this.result = result;
		this.source = source;
		this.reviewedAt = reviewedAt;
	}

}
