"""读取 platforms.json，作为服务端和前端共用的平台配置数据源。"""
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PLATFORMS_FILE = BASE_DIR / "platforms.json"
STATIC_JS_FILE = BASE_DIR / "static" / "platforms.data.js"


def load_platforms():
    with PLATFORMS_FILE.open(encoding="utf-8") as handle:
        return json.load(handle)["platforms"]


PLATFORMS = load_platforms()
_BY_KEY = {item["key"]: item for item in PLATFORMS}


def get_platform(key):
    return _BY_KEY.get(key)


def export_static_js():
    data = json.dumps(PLATFORMS, ensure_ascii=False, indent=2)
    return (
        "// 由 platforms.py --export 生成，修改 platforms.json 后重新执行。\n"
        "window.PLATFORM_DATA = " + data + ";\n"
    )


def main():
    STATIC_JS_FILE.write_text(export_static_js(), encoding="utf-8")
    print(f"wrote {STATIC_JS_FILE}")


if __name__ == "__main__":
    main()
