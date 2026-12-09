"""Flask 入口：静态文件、平台配置、出稿接口和健康检查。"""
import logging

from flask import Flask, jsonify, request, send_from_directory

import fallback
import platforms
import providers

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("app")

app = Flask(__name__, static_folder="static", static_url_path="/static")


@app.get("/")
def index():
    return send_from_directory(platforms.BASE_DIR, "index.html")


@app.get("/api/platforms")
def api_platforms():
    return jsonify({"platforms": platforms.PLATFORMS})


@app.get("/api/health")
def api_health():
    return jsonify(
        {
            "status": "ok",
            "platforms": len(platforms.PLATFORMS),
            "providers": {
                name: providers.has_key(name) for name in providers.PROVIDERS
            },
        }
    )


@app.post("/api/generate")
def api_generate():
    data = request.get_json(silent=True) or {}
    platform = platforms.get_platform(str(data.get("platform", "")).strip())
    topic = str(data.get("topic", "")).strip()
    keywords = data.get("keywords")
    if platform is None:
        return jsonify({"error": "unknown platform"}), 400
    if not topic:
        return jsonify({"error": "topic is required"}), 400
    if (
        not isinstance(keywords, list)
        or len(keywords) != 3
        or any(not str(item).strip() for item in keywords)
    ):
        return jsonify({"error": "keywords must be three non-empty strings"}), 400
    keywords = [str(item).strip() for item in keywords]

    requested = str(data.get("provider", "auto")).strip()
    if requested in providers.PROVIDERS:
        order = [requested]
    else:
        order = ["deepseek", "zhipu"]
    provider = next((name for name in order if providers.has_key(name)), None)

    if provider is None:
        logger.info(
            "fallback platform=%s reason=no_key", platform["key"]
        )
        return jsonify(
            fallback.generate(platform["key"], topic, keywords, reason="no_key")
        )

    try:
        title, body, tags = providers.generate(provider, platform, topic, keywords)
    except providers.ProviderError as exc:
        logger.warning(
            "fallback platform=%s provider=%s reason=%s",
            platform["key"],
            provider,
            exc.reason,
        )
        return jsonify(
            fallback.generate(platform["key"], topic, keywords, reason=exc.reason)
        )

    tags = [
        tag
        if tag.startswith("#")
        else platform["tag_format"].format(tag=tag.strip("# "))
        for tag in tags
    ]
    logger.info("provider platform=%s provider=%s", platform["key"], provider)
    return jsonify(
        fallback.assemble_result(
            platform, title, body, tags, source="provider", provider=provider
        )
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5057, debug=False)
