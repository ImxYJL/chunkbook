package com.chunkbook.expression;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.chunkbook.common.TextUtils;
import com.chunkbook.script.Script;
import com.chunkbook.user.User;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 외울 표현. 단어, 구동사, 청크, 문장을 모두 담는다. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Expression {

	static final int MAX_EXAMPLES = 20;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	private User user;

	@Enumerated(EnumType.STRING)
	private ExpressionType type;

	/** 구동사일 때만 있다. */
	@Enumerated(EnumType.STRING)
	private PhrasalKind phrasalKind;

	private String textEn;

	private String meaningKo;

	/** 처음 저장한 문장. 그 뒤에 저장한 문장은 examples에 들어간다. */
	private String sourceEn;

	private String sourceKo;

	/** sourceEn이 나온 지문. 지문 없이 저장했거나 지문을 지웠으면 null이다. */
	@ManyToOne(fetch = FetchType.LAZY)
	private Script script;

	/** 예문은 표현에 딸린 것이라 따로 저장하지 않는다. 이 목록에 넣고 빼면 DB에도 반영된다. */
	@OneToMany(mappedBy = "expression", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("id")
	private List<Example> examples = new ArrayList<>();

	/** 별 개수. */
	private int checkCount;

	/** 암기 레벨. 1부터 5까지다. */
	private int level;

	private Instant nextReviewAt;

	@CreationTimestamp
	private Instant createdAt;

	@UpdateTimestamp
	private Instant updatedAt;

	/** 새 표현은 레벨 1이고, 저장하자마자 복습할 수 있다. */
	public Expression(User user, ExpressionType type, PhrasalKind phrasalKind, String textEn, String meaningKo) {
		this.user = user;
		this.type = type;
		this.phrasalKind = phrasalKind;
		this.textEn = textEn;
		this.meaningKo = meaningKo;
		this.level = 1;
		this.nextReviewAt = Instant.now();
	}

	public void edit(ExpressionType type, PhrasalKind phrasalKind, String textEn, String meaningKo, String sourceEn,
			String sourceKo) {
		this.type = type;
		this.phrasalKind = phrasalKind;
		this.textEn = textEn;
		this.meaningKo = meaningKo;
		this.sourceEn = sourceEn;
		this.sourceKo = sourceKo;
	}

	public void changeCheckCount(int checkCount) {
		this.checkCount = checkCount;
	}

	/**
	 * 출처 문장을 더한다. 첫 문장은 출처가 되고, 그다음부터는 예문이 된다. 지문 없이 저장하면 script가 null이다.
	 * 자세한 규칙은 docs/api.md의 "합치는 규칙"에 있다.
	 */
	public void addSource(String en, String ko, Script script) {
		if (hasSentence(en, script) || linkToScript(en, script)) {
			return;
		}
		if (sourceEn == null) {
			this.sourceEn = en;
			this.sourceKo = ko;
			this.script = script;
		} else {
			addExample(en, ko, script);
		}
	}

	/** 직접 쓴 예문을 더한다. 이미 있는 문장이면 더하지 않는다. */
	public void addExampleIfAbsent(String en, String ko) {
		if (!hasSentence(en, null)) {
			addExample(en, ko, null);
		}
	}

	/** 예문을 더한다. 이미 20개면 더하지 않는다. */
	public void addExample(String en, String ko, Script script) {
		if (examples.size() < MAX_EXAMPLES) {
			examples.add(new Example(this, en, ko, script));
		}
	}

	/** 출처 문장과 예문 중에서 이 지문에서 온 것. */
	public List<String> getSentencesFrom(Script script) {
		List<String> sentences = new ArrayList<>();
		if (isSameScript(this.script, script)) {
			sentences.add(sourceEn);
		}
		for (Example example : examples) {
			if (isSameScript(example.getScript(), script)) {
				sentences.add(example.getEn());
			}
		}
		return sentences;
	}

	/**
	 * 이 지문에서 이미 저장한 문장인지. script가 null이면 어디에서 저장했든 이미 있는 문장이다.
	 *
	 * 다른 지문에서 저장한 똑같은 문장은 "이미 있다"고 보지 않는다. 그 문장을 건너뛰면 이번 지문에는 표시가 생기지 않는다.
	 */
	private boolean hasSentence(String en, Script script) {
		if (isSameSentence(sourceEn, en) && (script == null || isSameScript(this.script, script))) {
			return true;
		}
		for (Example example : examples) {
			if (isSameSentence(example.getEn(), en) && (script == null || isSameScript(example.getScript(), script))) {
				return true;
			}
		}
		return false;
	}

	/** 같은 문장이 지문과 연결되지 않은 채 남아 있으면 이 지문에 연결하고 true를 준다. 지문을 지웠다가 다시 만든 경우다. */
	private boolean linkToScript(String en, Script script) {
		if (isSameSentence(sourceEn, en) && this.script == null) {
			this.script = script;
			return true;
		}
		for (Example example : examples) {
			if (isSameSentence(example.getEn(), en) && example.getScript() == null) {
				example.linkScript(script);
				return true;
			}
		}
		return false;
	}

	private static boolean isSameScript(Script a, Script b) {
		return a != null && b != null && a.getId().equals(b.getId());
	}

	/** 볼드 표시(**)와 공백만 다르면 같은 문장이다. */
	private static boolean isSameSentence(String a, String b) {
		return a != null && b != null && toPlain(a).equals(toPlain(b));
	}

	private static String toPlain(String sentence) {
		return TextUtils.collapseSpaces(sentence.replace("**", ""));
	}

}
