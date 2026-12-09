import platforms


def test_static_platform_data_matches_json():
    content = platforms.STATIC_JS_FILE.read_text(encoding="utf-8")
    assert content == platforms.export_static_js()
