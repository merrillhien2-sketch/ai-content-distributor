// 由 platforms.py --export 生成，修改 platforms.json 后重新执行。
window.PLATFORM_DATA = [
  {
    "key": "gongzhonghao",
    "name": "公众号",
    "max_chars": 2000,
    "title_max": 24,
    "hashtag_count": 3,
    "paragraph_style": "分段讲解，每段两到三句",
    "title_rule": "陈述式标题，带上热点主体",
    "paragraph_separator": "\n\n",
    "title_pattern": "{topic}：从{kw1}、{kw2}、{kw3}三个角度看",
    "paragraphs": [
      "今天聊一个被反复提到的话题：{topic}。把它拆成三块看：{kw1}、{kw2}、{kw3}。",
      "先看{kw1}。它决定了这件事的起点，也决定了讨论的基础。把已知的信息和未知的部分分开，判断会清楚很多。",
      "再看{kw2}。过程里最容易出现信息差，不同渠道给出的说法并不一致。把时间线和数据来源对齐，能减少误读。",
      "最后看{kw3}。它影响后续走向，短期看动作，长期看机制。只盯一个指标，很容易得出相反结论。",
      "回到{topic}本身。先确认{kw1}，再核对{kw2}，最后用{kw3}做判断。这三步做完，再决定要不要跟进。",
      "如果只能记住一句话：结论跟着证据走，不跟着情绪走。"
    ],
    "tag_candidates": [
      "{topic}",
      "{kw1}",
      "{kw2}"
    ],
    "tag_format": "#{tag}"
  },
  {
    "key": "xiaohongshu",
    "name": "小红书",
    "max_chars": 1000,
    "title_max": 20,
    "hashtag_count": 6,
    "paragraph_style": "口语化短句，一句一行",
    "title_rule": "标题带数字和分隔符，突出可读性",
    "paragraph_separator": "\n",
    "title_pattern": "3个角度看懂{topic}",
    "paragraphs": [
      "最近{topic}讨论很多，我把{kw1}、{kw2}、{kw3}整理成了笔记。",
      "先说{kw1}：这是判断的起点，别只看表面。",
      "{kw2}：过程里最容易踩坑的地方，提前知道能省很多时间。",
      "{kw3}：决定后面怎么走，建议单独记一条。",
      "总结一下：先看{kw1}，再核对{kw2}，最后用{kw3}收尾。"
    ],
    "tag_candidates": [
      "{topic}",
      "{kw1}",
      "{kw2}",
      "{kw3}",
      "干货分享",
      "经验笔记"
    ],
    "tag_format": "#{tag}"
  },
  {
    "key": "weibo",
    "name": "微博",
    "max_chars": 140,
    "title_max": 30,
    "hashtag_count": 2,
    "paragraph_style": "一句话结论加一句观点",
    "title_rule": "话题式标题，用 # 包裹热点",
    "paragraph_separator": "\n",
    "title_pattern": "#{topic}#",
    "paragraphs": [
      "{kw1}是前提，{kw2}是关键，{kw3}决定结果。我的看法：先看事实，再谈观点。"
    ],
    "tag_candidates": [
      "{kw1}",
      "{kw2}"
    ],
    "tag_format": "#{tag}#"
  },
  {
    "key": "zhihu",
    "name": "知乎",
    "max_chars": 3000,
    "title_max": 30,
    "hashtag_count": 3,
    "paragraph_style": "先给结论，再分点论述",
    "title_rule": "提问式标题，先给问题再给范围",
    "paragraph_separator": "\n\n",
    "title_pattern": "{topic}怎么看？从{kw1}、{kw2}、{kw3}说起",
    "paragraphs": [
      "先给结论：{topic}的讨论，绕不开{kw1}、{kw2}和{kw3}三个变量。",
      "第一点，{kw1}。这一层决定基本盘，数据比表态更有说服力。把可核对的数字列出来，再讨论趋势。",
      "第二点，{kw2}。过程里会出现反复，关键是看时间窗口，而不是单点。不同来源的口径需要先统一。",
      "第三点，{kw3}。它影响最终结果，也影响后续的判断标准。短期看变化，长期看约束条件。",
      "回到问题本身：把{kw1}和{kw2}理清，再讨论{kw3}，结论会更稳。反过来推导，容易只看到支持自己的证据。",
      "如果要给一个可执行的顺序：先收集{kw1}的数据，再复盘{kw2}的过程，最后评估{kw3}的影响。"
    ],
    "tag_candidates": [
      "{topic}",
      "{kw1}",
      "{kw2}"
    ],
    "tag_format": "#{tag}"
  },
  {
    "key": "douyin",
    "name": "抖音",
    "max_chars": 300,
    "title_max": 15,
    "hashtag_count": 5,
    "paragraph_style": "开头三秒钩子，短句口播",
    "title_rule": "强冲突短标题，口语化",
    "paragraph_separator": "\n",
    "title_pattern": "{topic}，{kw1}才是关键",
    "paragraphs": [
      "先说结论：{topic}这件事，{kw1}最关键。",
      "第一，{kw1}决定起点。",
      "第二，{kw2}影响过程。",
      "第三，{kw3}决定结果。",
      "记住这三点，再看同类消息就不会被带节奏。"
    ],
    "tag_candidates": [
      "{topic}",
      "{kw1}",
      "{kw2}",
      "{kw3}",
      "热点解读"
    ],
    "tag_format": "#{tag}"
  },
  {
    "key": "bilibili",
    "name": "B站",
    "max_chars": 1500,
    "title_max": 30,
    "hashtag_count": 4,
    "paragraph_style": "分段说明，按部分推进",
    "title_rule": "栏目式标题，用方括号标出关键词",
    "paragraph_separator": "\n\n",
    "title_pattern": "【{kw1}】{topic}：从{kw2}到{kw3}",
    "paragraphs": [
      "这期视频聊{topic}，重点放在{kw1}、{kw2}、{kw3}三部分。",
      "第一部分，先看{kw1}的现状，把背景补齐。哪些信息已经确认，哪些还只是推测，需要分开说。",
      "第二部分，拆{kw2}的过程，中间有哪些关键节点。按时间顺序过一遍，比只看结论更容易理解。",
      "第三部分，讲{kw3}的影响，以及后续可以怎么跟进。这里会给出几个可观察的指标。",
      "如果只想记一句话：先看{kw1}，再看{kw2}，最后盯住{kw3}。"
    ],
    "tag_candidates": [
      "{topic}",
      "{kw1}",
      "{kw2}",
      "{kw3}"
    ],
    "tag_format": "#{tag}"
  }
];
