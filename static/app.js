(function () {
  "use strict";

  var platforms = window.PLATFORM_DATA || [];
  var state = { online: false, busy: false };

  var topicInput = document.getElementById("topic");
  var kwInputs = [
    document.getElementById("kw1"),
    document.getElementById("kw2"),
    document.getElementById("kw3")
  ];
  var picker = document.getElementById("platform-picker");
  var generateBtn = document.getElementById("generate");
  var message = document.getElementById("message");
  var results = document.getElementById("results");
  var mode = document.getElementById("mode");

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function buildPicker() {
    platforms.forEach(function (platform) {
      var label = el("label");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.id = "p-" + platform.key;
      box.value = platform.key;
      box.checked = true;
      label.appendChild(box);
      label.appendChild(el("span", "", platform.name));
      picker.appendChild(label);
    });
  }

  function renderTemplate(template, topic, keywords) {
    return template
      .split("{topic}").join(topic)
      .split("{kw1}").join(keywords[0])
      .split("{kw2}").join(keywords[1])
      .split("{kw3}").join(keywords[2]);
  }

  function fitTitle(title, limit) {
    title = title.trim();
    if (title.length <= limit) {
      return title;
    }
    return title.slice(0, limit - 1) + "…";
  }

  function fitBody(title, body, maxChars) {
    var room = maxChars - title.length;
    if (body.length <= room) {
      return body;
    }
    if (room <= 1) {
      return "…".slice(0, room);
    }
    return body.slice(0, room - 1).replace(/\s+$/, "") + "…";
  }

  function buildTags(platform, topic, keywords) {
    var names = [];
    platform.tag_candidates.forEach(function (pattern) {
      var name = renderTemplate(pattern, topic, keywords);
      if (names.indexOf(name) === -1) {
        names.push(name);
      }
    });
    var index = 1;
    while (names.length < platform.hashtag_count) {
      names.push("热点话题" + index);
      index += 1;
    }
    names = names.slice(0, platform.hashtag_count);
    return names.map(function (name) {
      return platform.tag_format.split("{tag}").join(name);
    });
  }

  function localGenerate(platform, topic, keywords, reason) {
    var title = fitTitle(
      renderTemplate(platform.title_pattern, topic, keywords),
      platform.title_max
    );
    var body = platform.paragraphs.map(function (paragraph) {
      return renderTemplate(paragraph, topic, keywords);
    }).join(platform.paragraph_separator);
    body = fitBody(title, body.trim(), platform.max_chars);
    var tags = buildTags(platform, topic, keywords);
    return {
      platform: platform.key,
      name: platform.name,
      title: title,
      body: body,
      tags: tags,
      char_count: title.length + body.length,
      max_chars: platform.max_chars,
      hashtag_count: platform.hashtag_count,
      source: "fallback",
      provider: null,
      fallback_reason: reason || "local"
    };
  }

  function detectApi() {
    if (location.protocol === "file:") {
      return Promise.resolve(false);
    }
    return fetch("/api/health", { cache: "no-store" })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (data) {
        return Boolean(data) && data.status === "ok";
      })
      .catch(function () {
        return false;
      });
  }

  function showMode(online) {
    state.online = online;
    if (online) {
      mode.textContent = "服务已连接：优先调用接口，接口失败时自动切到本地模板";
      mode.className = "mode online";
    } else {
      mode.textContent = "离线模式：全部使用本地模板，不发起网络请求";
      mode.className = "mode";
    }
  }

  function setMessage(text, ok) {
    message.textContent = text;
    message.className = ok ? "message ok" : "message";
  }

  function reasonText(reason) {
    if (!reason) {
      return "";
    }
    var labels = {
      no_key: "未配置 API Key",
      timeout: "接口超时",
      request_error: "网络请求失败",
      bad_response: "接口返回异常",
      bad_json: "接口返回格式异常",
      empty_content: "接口返回空内容"
    };
    if (labels[reason]) {
      return labels[reason];
    }
    if (reason.indexOf("http_") === 0) {
      return "接口状态码 " + reason.slice(5);
    }
    return reason;
  }

  function apiGenerate(platformKey, topic, keywords) {
    return fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: platformKey,
        topic: topic,
        keywords: keywords
      })
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return response.json();
    });
  }

  function buildCard(item) {
    var card = el("article", "card");
    var head = el("div", "card-head");
    head.appendChild(el("h2", "", item.name));
    var isProvider = item.source === "provider";
    head.appendChild(el("span", "badge " + (isProvider ? "provider" : "fallback"),
      isProvider ? "接口生成" : "本地模板"));
    card.appendChild(head);

    card.appendChild(el("h3", "", item.title));
    card.appendChild(el("p", "body", item.body));

    var tagRow = el("div", "tags");
    item.tags.forEach(function (tag) {
      tagRow.appendChild(el("span", "tag", tag));
    });
    card.appendChild(tagRow);

    var bodyLength = item.body.length;
    var charCount = typeof item.char_count === "number"
      ? item.char_count
      : item.title.length + bodyLength;
    card.appendChild(el("p", "meta",
      "标题 " + item.title.length + " 字 · 正文 " + bodyLength +
      " 字 · 合计 " + charCount + " / 上限 " + item.max_chars));

    if (!isProvider && item.fallback_reason) {
      card.appendChild(el("p", "reason", "原因：" + reasonText(item.fallback_reason)));
    }
    return card;
  }

  function renderResults(items) {
    results.innerHTML = "";
    items.forEach(function (item) {
      results.appendChild(buildCard(item));
    });
    var providerCount = items.filter(function (item) {
      return item.source === "provider";
    }).length;
    var fallbackCount = items.length - providerCount;
    setMessage(
      "本次出稿：接口生成 " + providerCount + " 个，本地模板 " + fallbackCount + " 个",
      providerCount > 0
    );
  }

  function renderEmpty() {
    results.innerHTML = "";
    results.appendChild(el("p", "empty", "填写热点和三个关键词后点击生成"));
  }

  async function handleGenerate() {
    if (state.busy) {
      return;
    }
    var topic = topicInput.value.trim();
    var keywords = kwInputs.map(function (input) {
      return input.value.trim();
    });
    if (!topic) {
      setMessage("请先填写热点标题");
      topicInput.focus();
      return;
    }
    if (keywords.some(function (keyword) { return !keyword; })) {
      setMessage("请把三个关键词都填上");
      return;
    }
    var selected = platforms.filter(function (platform) {
      var box = document.getElementById("p-" + platform.key);
      return box && box.checked;
    });
    if (!selected.length) {
      setMessage("至少选择一个平台");
      return;
    }

    state.busy = true;
    generateBtn.disabled = true;
    setMessage("正在生成");

    var output = [];
    for (var i = 0; i < selected.length; i += 1) {
      var platform = selected[i];
      if (state.online) {
        try {
          output.push(await apiGenerate(platform.key, topic, keywords));
          continue;
        } catch (error) {
          output.push(localGenerate(platform, topic, keywords, "接口请求失败，已切到本地模板"));
          continue;
        }
      }
      output.push(localGenerate(platform, topic, keywords, "离线模式"));
    }

    state.busy = false;
    generateBtn.disabled = false;
    renderResults(output);
  }

  buildPicker();
  renderEmpty();
  detectApi().then(showMode);
  generateBtn.addEventListener("click", handleGenerate);
  [topicInput].concat(kwInputs).forEach(function (input) {
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        handleGenerate();
      }
    });
  });
})();
