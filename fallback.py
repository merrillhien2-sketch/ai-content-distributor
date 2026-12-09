"""本地模板出稿：不联网，按平台配置生成标题、正文和话题标签。"""
from platforms import get_platform


def _render(template, topic, keywords):
    return template.format(
        topic=topic, kw1=keywords[0], kw2=keywords[1], kw3=keywords[2]
    )


def _fit_title(title, limit):
    title = title.strip()
    if len(title) <= limit:
        return title
    return title[: limit - 1] + "…"


def _fit_body(title, body, max_chars):
    room = max_chars - len(title)
    if len(body) <= room:
        return body
    if room <= 1:
        return "…"[:room]
    return body[: room - 1].rstrip() + "…"


def _build_tags(platform, topic, keywords):
    values = {"topic": topic, "kw1": keywords[0], "kw2": keywords[1], "kw3": keywords[2]}
    names = []
    for pattern in platform["tag_candidates"]:
        name = pattern.format(**values)
        if name not in names:
            names.append(name)
    index = 1
    while len(names) < platform["hashtag_count"]:
        names.append(f"热点话题{index}")
        index += 1
    names = names[: platform["hashtag_count"]]
    return [platform["tag_format"].format(tag=name) for name in names]


def assemble_result(platform, title, body, tags, source, provider=None, reason=None):
    title = _fit_title(title, platform["title_max"])
    body = _fit_body(title, body.strip(), platform["max_chars"])
    tags = tags[: platform["hashtag_count"]]
    return {
        "platform": platform["key"],
        "name": platform["name"],
        "title": title,
        "body": body,
        "tags": tags,
        "char_count": len(title) + len(body),
        "max_chars": platform["max_chars"],
        "hashtag_count": platform["hashtag_count"],
        "source": source,
        "provider": provider,
        "fallback_reason": reason,
    }


def generate(platform_key, topic, keywords, reason="local"):
    platform = get_platform(platform_key)
    if platform is None:
        raise KeyError(platform_key)
    title = _render(platform["title_pattern"], topic, keywords)
    paragraphs = [_render(item, topic, keywords) for item in platform["paragraphs"]]
    body = platform["paragraph_separator"].join(paragraphs)
    tags = _build_tags(platform, topic, keywords)
    return assemble_result(
        platform, title, body, tags, source="fallback", reason=reason
    )
