"""DeepSeek 与智谱的接口调用。密钥只从环境变量读取。"""
import json
import os

import requests

TIMEOUT = 8
RETRIES = 1

PROVIDERS = {
    "deepseek": {
        "env": "DEEPSEEK_API_KEY",
        "url": "https://api.deepseek.com/chat/completions",
        "model": "deepseek-chat",
    },
    "zhipu": {
        "env": "ZHIPU_API_KEY",
        "url": "https://open.bigmodel.cn/api/paas/v4/chat/completions",
        "model": "glm-4-flash",
    },
}


class ProviderError(Exception):
    def __init__(self, provider, reason):
        super().__init__(f"{provider}: {reason}")
        self.provider = provider
        self.reason = reason


def has_key(name):
    config = PROVIDERS.get(name)
    if config is None:
        return False
    return bool(os.environ.get(config["env"], "").strip())


def available():
    return [name for name in PROVIDERS if has_key(name)]


def _prompt(platform, topic, keywords):
    return (
        f"你是中文内容编辑。请为平台「{platform['name']}」写一条可直接发布的文案。\n"
        f"热点：{topic}\n"
        f"关键词：{keywords[0]}、{keywords[1]}、{keywords[2]}\n"
        f"标题不超过 {platform['title_max']} 字，{platform['title_rule']}。\n"
        f"正文{platform['paragraph_style']}，标题加正文不超过 {platform['max_chars']} 字。\n"
        f"给出 {platform['hashtag_count']} 个话题标签。\n"
        '只返回 JSON，不要解释，格式：{"title": "...", "body": "...", "tags": ["..."]}'
    )


def chat(provider, messages, timeout=TIMEOUT, retries=RETRIES):
    config = PROVIDERS.get(provider)
    if config is None:
        raise ProviderError(provider, "unknown_provider")
    key = os.environ.get(config["env"], "").strip()
    if not key:
        raise ProviderError(provider, "no_key")

    last_reason = "unknown"
    for _ in range(retries + 1):
        try:
            response = requests.post(
                config["url"],
                headers={
                    "Authorization": f"Bearer {key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": config["model"],
                    "messages": messages,
                    "temperature": 0.7,
                },
                timeout=timeout,
            )
        except requests.Timeout:
            last_reason = "timeout"
            continue
        except requests.RequestException:
            last_reason = "request_error"
            continue

        if response.status_code != 200:
            last_reason = f"http_{response.status_code}"
            continue

        try:
            return response.json()["choices"][0]["message"]["content"]
        except (ValueError, KeyError, IndexError, TypeError):
            raise ProviderError(provider, "bad_response")

    raise ProviderError(provider, last_reason)


def _parse(content, provider):
    text = content.strip()
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end <= start:
        raise ProviderError(provider, "bad_json")
    try:
        data = json.loads(text[start : end + 1])
    except ValueError:
        raise ProviderError(provider, "bad_json")

    title = str(data.get("title", "")).strip()
    body = str(data.get("body", "")).strip()
    raw_tags = data.get("tags") or []
    tags = [str(item).strip() for item in raw_tags if str(item).strip()]
    if not title or not body:
        raise ProviderError(provider, "empty_content")
    return title, body, tags


def generate(provider, platform, topic, keywords):
    content = chat(
        provider, [{"role": "user", "content": _prompt(platform, topic, keywords)}]
    )
    return _parse(content, provider)
