import requests

import fallback
import platforms
import providers

TOPIC = "AI 眼镜进入量产"
KEYWORDS = ["出货量", "供应链", "价格"]


def payload(**overrides):
    data = {"platform": "gongzhonghao", "topic": TOPIC, "keywords": KEYWORDS}
    data.update(overrides)
    return data


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.get_json()
    assert data["status"] == "ok"
    assert data["platforms"] == 6
    assert set(data["providers"]) == {"deepseek", "zhipu"}


def test_platforms_endpoint(client):
    data = client.get("/api/platforms").get_json()
    assert len(data["platforms"]) == 6
    assert {item["key"] for item in data["platforms"]} == {
        "gongzhonghao",
        "xiaohongshu",
        "weibo",
        "zhihu",
        "douyin",
        "bilibili",
    }


def test_no_key_uses_fallback(client):
    response = client.post("/api/generate", json=payload())
    assert response.status_code == 200
    data = response.get_json()
    assert data["source"] == "fallback"
    assert data["fallback_reason"] == "no_key"
    assert data["title"]
    assert data["body"]
    assert data["tags"]


def test_provider_timeout_falls_back(client, monkeypatch):
    monkeypatch.setenv("DEEPSEEK_API_KEY", "test-key")
    calls = []

    def fake_post(*args, **kwargs):
        calls.append(kwargs.get("timeout"))
        raise requests.Timeout("timed out")

    monkeypatch.setattr(providers.requests, "post", fake_post)
    response = client.post("/api/generate", json=payload())
    data = response.get_json()
    assert data["source"] == "fallback"
    assert data["fallback_reason"] == "timeout"
    assert calls == [8, 8]


def test_provider_success_with_mock(client, monkeypatch):
    monkeypatch.setenv("DEEPSEEK_API_KEY", "test-key")

    class FakeResponse:
        status_code = 200

        def json(self):
            return {
                "choices": [
                    {
                        "message": {
                            "content": '{"title": "接口标题", "body": "接口正文", "tags": ["#接口标签"]}'
                        }
                    }
                ]
            }

    monkeypatch.setattr(providers.requests, "post", lambda *args, **kwargs: FakeResponse())
    response = client.post("/api/generate", json=payload())
    data = response.get_json()
    assert data["source"] == "provider"
    assert data["provider"] == "deepseek"
    assert data["title"] == "接口标题"
    assert data["body"] == "接口正文"


def test_all_platforms_non_empty():
    for platform in platforms.PLATFORMS:
        result = fallback.generate(platform["key"], TOPIC, KEYWORDS)
        assert result["title"]
        assert result["body"]
        assert result["tags"]


def test_char_limit():
    for platform in platforms.PLATFORMS:
        result = fallback.generate(platform["key"], TOPIC, KEYWORDS)
        assert result["char_count"] <= platform["max_chars"]


def test_hashtag_count():
    for platform in platforms.PLATFORMS:
        result = fallback.generate(platform["key"], TOPIC, KEYWORDS)
        assert len(result["tags"]) == platform["hashtag_count"]


def test_invalid_payload(client):
    response = client.post("/api/generate", json=payload(keywords=["只有一个"]))
    assert response.status_code == 400
