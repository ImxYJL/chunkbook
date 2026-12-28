package com.chunkbook;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.RequestHeadersSpec;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

/**
 * 테스트용 브라우저. 받은 쿠키를 기억했다가 다음 요청에 보내고, axios처럼 XSRF-TOKEN 쿠키 값을 헤더에 넣는다.
 * 유저 두 명을 확인할 때는 브라우저를 두 개 연다.
 */
public class TestBrowser {

	private final RestTestClient client;
	private final Map<String, ResponseCookie> cookies = new HashMap<>();

	TestBrowser(String baseUrl) {
		this.client = RestTestClient.bindToServer().baseUrl(baseUrl).build();
	}

	public ResponseSpec get(String url) {
		return send(client.get().uri(url));
	}

	public ResponseSpec post(String url, String json) {
		return sendWithCsrfHeader(client.post().uri(url).contentType(MediaType.APPLICATION_JSON).body(json));
	}

	public ResponseSpec put(String url, String json) {
		return sendWithCsrfHeader(client.put().uri(url).contentType(MediaType.APPLICATION_JSON).body(json));
	}

	public ResponseSpec delete(String url) {
		return sendWithCsrfHeader(client.delete().uri(url));
	}

	/** 다른 사이트가 이 브라우저에서 몰래 보낸 요청을 흉내 낸다. 쿠키는 따라가지만 헤더는 넣지 못한다. */
	public ResponseSpec postFromOtherSite(String url, String json) {
		return send(client.post().uri(url).contentType(MediaType.APPLICATION_JSON).body(json));
	}

	public ResponseCookie getCookie(String name) {
		return cookies.get(name);
	}

	public void setCookie(ResponseCookie cookie) {
		cookies.put(cookie.getName(), cookie);
	}

	private ResponseSpec sendWithCsrfHeader(RequestHeadersSpec<?> request) {
		ResponseCookie csrfCookie = cookies.get("XSRF-TOKEN");
		if (csrfCookie != null) {
			request.header("X-XSRF-TOKEN", csrfCookie.getValue());
		}
		return send(request);
	}

	private ResponseSpec send(RequestHeadersSpec<?> request) {
		for (ResponseCookie cookie : cookies.values()) {
			request.cookie(cookie.getName(), cookie.getValue());
		}
		ResponseSpec response = request.exchange();

		for (ResponseCookie cookie : response.returnResult().getResponseCookies().toSingleValueMap().values()) {
			// 수명이 0인 쿠키는 지우라는 뜻이다
			if (cookie.getMaxAge().isZero()) {
				cookies.remove(cookie.getName());
			} else {
				cookies.put(cookie.getName(), cookie);
			}
		}
		return response;
	}

}
