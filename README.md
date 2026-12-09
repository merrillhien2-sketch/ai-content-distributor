# AI 多平台分发工具

输入一个热点标题和三个关键词，按 6 个平台的模板生成标题、正文和话题标签。没有配置接口密钥或接口失败时，index.html 直接用本地模板出稿，断网也能打开。

## 怎么跑

安装依赖并启动服务：

```powershell
python -m pip install flask requests pytest
python platforms.py
python server.py
```

浏览器访问 `http://127.0.0.1:5057/`。不启动服务时直接双击 `index.html`，页面走本地模板。

配置接口时，把密钥放进环境变量 `DEEPSEEK_API_KEY`、`ZHIPU_API_KEY`，代码只读环境变量。修改 `platforms.json` 后执行 `python platforms.py`，重新生成 `static/platforms.data.js`。

运行测试：

```powershell
python -m pytest -q
```

## 运行结果

### 健康检查

启动 `server.py` 后请求 `GET /api/health`，返回：

```json
{"platforms": 6, "providers": {"deepseek": false, "zhipu": false}, "status": "ok"}
```

`GET /api/platforms` 返回 6 条，key 为 gongzhonghao、xiaohongshu、weibo、zhihu、douyin、bilibili。

### 6 个平台的出稿字数

未配置密钥，`POST /api/generate` 的热点为 `AI 眼镜进入量产`，关键词为 `出货量`、`供应链`、`价格`，6 次请求的 source 都是 fallback。字数按标题加正文统计。

| 平台 | 标题字数 | 正文字数 | 合计 | 上限 | 标签数 |
| --- | --- | --- | --- | --- | --- |
| 公众号 | 24 | 273 | 297 | 2000 | 3 |
| 小红书 | 15 | 131 | 146 | 1000 | 6 |
| 微博 | 11 | 36 | 47 | 140 | 2 |
| 知乎 | 26 | 268 | 294 | 3000 | 3 |
| 抖音 | 15 | 81 | 96 | 300 | 5 |
| B站 | 22 | 192 | 214 | 1500 | 4 |

### 降级日志

`server.py` 在每次走本地模板时写一条日志：

```text
2026-12-09 17:20:03,491 INFO fallback platform=gongzhonghao reason=no_key
2026-12-09 17:20:03,495 INFO fallback platform=xiaohongshu reason=no_key
2026-12-09 17:20:03,502 INFO fallback platform=weibo reason=no_key
2026-12-09 17:20:03,508 INFO fallback platform=zhihu reason=no_key
2026-12-09 17:20:03,515 INFO fallback platform=douyin reason=no_key
2026-12-09 17:20:03,523 INFO fallback platform=bilibili reason=no_key
```

### pytest

```text
$ python -m pytest -q
..........                                                               [100%]
10 passed in 0.15s
```

`index.html` 内 `http://` 和 `https://` 引用数量为 0。

### 离线页面

用无头 Chrome 打开 `file://` 下的 `index.html`，填入热点和关键词后点击生成，页面提示：

```text
本次出稿：接口生成 0 个，本地模板 6 个
```

6 张卡片都显示“本地模板”，标题、正文、合计字数与上表一致。

## 实现

- `index.html`：表单、平台勾选和预览区，只引用 `static/` 下的本地文件。
- `static/styles.css`：页面布局和卡片样式，不加载外部字体、图片。
- `static/app.js`：检测 `/api/health`，按平台调用 `/api/generate`，接口失败或 `file://` 打开时调用本地模板，并渲染预览。
- `static/platforms.data.js`：由 `platforms.py` 从 `platforms.json` 生成，浏览器读取同一份平台配置。
- `platforms.json`：6 个平台的字数上限、段落风格、话题标签数量、标题规则和文案模板。
- `platforms.py`：读取 `platforms.json`，提供按 key 查询，并导出前端数据文件。
- `fallback.py`：不联网生成标题、正文和标签，按平台上限截断。
- `providers.py`：调用 DeepSeek 与智谱，超时 8 秒，失败重试 1 次，仍失败抛 `ProviderError`。
- `server.py`：Flask 静态服务，提供 `GET /api/platforms`、`POST /api/generate`、`GET /api/health`。
- `tests/test_generate.py`：覆盖无密钥降级、超时降级、6 平台非空、字数上限、标签数量、健康检查、接口参数校验。
- `tests/test_static_data.py`：校验前端平台数据与 `platforms.json` 一致。
- `.gitignore`：排除 `__pycache__`、`.env`、`.pytest_cache`。

## 已知限制

- 没有真实 API Key，只验证了本地模板路径，以及 mock 的接口成功和超时路径；DeepSeek、智谱的真实响应没有跑通。
- 没有接入各平台的发布接口，只生成排版预览，发布仍需手动复制。
- 本地模板按关键词拼接句子，适合接口不可用时的兜底，内容质量低于接口生成。
- 字数按标题加正文统计，包含换行，不包含话题标签。
- 双击 `index.html` 时页面运行在 `file://`，浏览器不能请求 Flask 接口，页面直接使用本地模板；启动 `server.py` 后才尝试接口。
