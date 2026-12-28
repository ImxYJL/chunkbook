package com.chunkbook.home;

import java.util.List;

import com.chunkbook.expression.Expression;
import com.chunkbook.review.DailyReview;
import com.chunkbook.script.Script;

/** 홈 화면. */
public record HomeResponse(List<DailyReview> dailyReviews, List<HomeExpression> sentences,
		List<HomeExpression> expressions, List<HomeScript> scripts) {

	public record HomeExpression(Long id, String textEn, String meaningKo) {

		public static HomeExpression from(Expression expression) {
			return new HomeExpression(expression.getId(), expression.getTextEn(), expression.getMeaningKo());
		}

	}

	public record HomeScript(Long id, String title, String emoji) {

		public static HomeScript from(Script script) {
			return new HomeScript(script.getId(), script.getTitle(), script.getEmoji());
		}

	}

}
