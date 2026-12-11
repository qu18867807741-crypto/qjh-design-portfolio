GATE: OPEN 39 (rounds used up)

# 瞿积豪作品集 · 基础版验收记录

2026-12-10。React + Vite 本地预览已运行，生产构建通过。以用户首页 v2 设计稿、IP 原图与真实作品为依据。

## 构建与功能检查

`pnpm build`：通过。React、动效、作品数据已拆分打包，没有大于500 kB的单个脚本。

核心浏览器检查：136 项通过，页面运行错误和缺失资源错误 0 项。证据见 output/portfolio/verification/results.json。

键盘专项检查：31 项通过。Tab目标即时可见、焦点环清晰、跳转主要内容保留项目路由。证据见 output/portfolio/verification/keyboard.json。

已检查1920×1080、1440×900、1024×768、768×1024、390×844、320×720。版心不超过1700px，无文档横向溢出，首屏主要操作位于视口内。

## 作品分类检查

- 原始21个项目目录，现有22个独立案例，1067张图片和2份PDF。
- 运动健身紫色版：104张页面、1张标志；黄色版：15张页面。两套页面集合互不相交，全部120张原始素材均已归档。
- 中魁村：56张小程序页面、12个功能图标、16张视觉素材；封面及精选均为完整页面，图标单独网格，大图前后切换按类型隔离。
- 22个案例路由、刷新、作品分类和搜索、设计图搜索、分批加载、大图缩放和键盘切换、Esc关闭及滚动恢复、手机导航、剪贴板反馈、PDF链接、简历姓名、动效设置和系统减少动态效果均已实际操作验证。

渲染复查：中魁村12个图标及18张首批页面已等待实际解码加载完成，最终首页损坏图片为0。

## 最终预览

- 首页：output/portfolio/verification/homepage-full.png
- 桌面首屏：output/portfolio/verification/hero-1440.png
- 手机首屏：output/portfolio/verification/hero-390.png
- 中魁村图标：output/portfolio/verification/village-icons.png
- 中魁村页面：output/portfolio/verification/village-pages.png
- 运动紫色版：output/portfolio/verification/sports-community.png
- 运动黄色版：output/portfolio/verification/sports-community-yellow.png

## 通用模板门禁结果

门禁没有通过，保留39项规则差异，没有添加豁免或修改检查器。该检查器强制自身组件标记、严格整屏高、全左对齐、仅同页锚点、指定motion.css和随机moment；本项目按用户明确要求保留React挂载节点、哈希详情页、居中首屏、左图右文、全幅机器人背景和滚动动效。电话由用户简历提供，不是示例号码。

真实发现的对比度、移动标题边界、键盘不可见焦点问题已修复；最后一次检查未再报告contrast、focus、alt、collide、spill、hidden或runtime类型的FAIL。其余完整列表如下，供后续迭代参考，不能将通用门禁记录视为全通过。

```json
[
  {
    "check": "cta",
    "where": "section#work \"作品展示.\"",
    "msg": "the last section before the footer ends with no button",
    "fix": "add the action: a button in the hero, one on every priced item, one in the closing section",
    "widths": [
      1440,
      390
    ],
    "from": "consistency",
    "ids": [
      "cta"
    ],
    "wheres": [
      "section#work \"作品展示.\""
    ]
  },
  {
    "check": "copy-headline",
    "where": "section#home > div.wrap.hero-content > h1 \"让复杂的产品 拥有简单的体验。\"",
    "msg": "\"让复杂的产品 拥有简单的体验。\" does not name what is sold (ui, from flags)",
    "fix": "put the category noun in the h1 (and who it is for, or where), in 2 to 8 words",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "copy-headline"
    ],
    "wheres": [
      "section#home > div.wrap.hero-content > h1 \"让复杂的产品 拥有简单的体验。\""
    ]
  },
  {
    "check": "copy-fact",
    "where": "section#home > div.wrap.hero-content > h1 \"让复杂的产品 拥有简单的体验。\"",
    "msg": "the first screen holds no number, price, date, place, platform or genre",
    "fix": "put one hard fact from the brief on the first screen: a number, a price, a date, the place, the platforms it runs on or a game's genre; take it from the brief or remove the claim",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "copy-fact"
    ],
    "wheres": [
      "section#home > div.wrap.hero-content > h1 \"让复杂的产品 拥有简单的体验。\""
    ]
  },
  {
    "check": "off-grid",
    "where": "div.about-copy > div:nth-of-type(1) > p.section-label > i \"/\"",
    "msg": "left edge at 800px, 22px off a common edge of its section at 778px (7 elements, like span)",
    "fix": "move it onto the page margin, or the column edge its section uses",
    "widths": [
      1440,
      390
    ],
    "from": "consistency",
    "ids": [
      "off-grid"
    ],
    "wheres": [
      "div.about-copy > div:nth-of-type(1) > p.section-label > i \"/\""
    ]
  },
  {
    "check": "section-gaps",
    "where": "section#home / section#about",
    "msg": "0px between these sections, -100% against the median 58px",
    "fix": "use one gap between sections (all within 25% of each other)",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "section-gaps"
    ],
    "wheres": [
      "section#home / section#about"
    ]
  },
  {
    "check": "section-gaps",
    "where": "section#about / section#work",
    "msg": "116px between these sections, +100% against the median 58px",
    "fix": "use one gap between sections (all within 25% of each other)",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "section-gaps"
    ],
    "wheres": [
      "section#about / section#work"
    ]
  },
  {
    "check": "links",
    "where": "section#work > div.wrap > div.project-grid.home-project-grid > a.project-card:nth-of-type(1) \"01 / APP / 小程序 查看项目 Zhonghuan · Cloud wo\"",
    "msg": "\"01 / APP / 小程序 查看项目 Zhonghuan · Cloud wo\" goes to #project/zhonghuan-cloud, which is not on this page",
    "fix": "point every link at a real section, page or file",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "links"
    ],
    "wheres": [
      "section#work > div.wrap > div.project-grid.home-project-grid > a.project-card:nth-of-type(1) \"01 / APP / 小程序 查看项目 Zhonghuan · Cloud wo\""
    ]
  },
  {
    "check": "links",
    "where": "section#work > div.wrap > div.project-grid.home-project-grid > a.project-card:nth-of-type(2) \"02 / APP / 小程序 查看项目 Zhongkui · Village d\"",
    "msg": "\"02 / APP / 小程序 查看项目 Zhongkui · Village d\" goes to #project/zhongkui-village, which is not on this page",
    "fix": "point every link at a real section, page or file",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "links"
    ],
    "wheres": [
      "section#work > div.wrap > div.project-grid.home-project-grid > a.project-card:nth-of-type(2) \"02 / APP / 小程序 查看项目 Zhongkui · Village d\""
    ]
  },
  {
    "check": "links",
    "where": "section#work > div.wrap > div.work-more > a.text-link \"查看全部12个项目\"",
    "msg": "\"查看全部12个项目\" goes to #works/app, which is not on this page",
    "fix": "point every link at a real section, page or file",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "links"
    ],
    "wheres": [
      "section#work > div.wrap > div.work-more > a.text-link \"查看全部12个项目\""
    ]
  },
  {
    "check": "effect-kind",
    "where": "(the page)",
    "msg": "a service page (--type) moves with the scroll: scroll libraries or timelines (ScrollTrigger, ScrollSmoother): effects fit tech, gaming and software pages and a product with a technical subject, never a place, shop or service page (house rule)",
    "fix": "take the scroll-driven motion off: on a place, shop or service page the page scrolls plainly and the parts sit still",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "effect-kind"
    ],
    "wheres": [
      "(the page)"
    ]
  },
  {
    "check": "phone-number",
    "where": "footer#contact > div.wrap.contact-wrap > div.contact-channels > a.text-link:nth-of-type(2) \"tel:18867807741\"",
    "msg": "a tel: link calls a number in a real dialable format: \"tel:18867807741\"; a visitor can dial it and reach a stranger",
    "fix": "drop the number and its tel: link (a \"Request a call\" form may stand in), unless the brief gives the number",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "phone-number"
    ],
    "wheres": [
      "footer#contact > div.wrap.contact-wrap > div.contact-channels > a.text-link:nth-of-type(2) \"tel:18867807741\""
    ]
  },
  {
    "check": "motion-layer",
    "where": "html[data-motion]",
    "msg": "the page marks <html data-motion> but motion.css is not loaded: buttons, links, cards and photos answer nothing on hover",
    "fix": "link assets/motion/motion.css after cards.css and keep data-motion on <html> (both, or neither)",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "motion-layer"
    ],
    "wheres": [
      "html[data-motion]"
    ]
  },
  {
    "check": "hero-enter",
    "where": "section#home",
    "msg": "the hero does not enter on load: no head line setting html.m-enter (motion.md, The hero's entrance)",
    "fix": "put data-enter on the hero <section> and keep the head line from starter.html that sets html.m-enter",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "hero-enter"
    ],
    "wheres": [
      "section#home"
    ]
  },
  {
    "check": "moment-none",
    "where": "(the page)",
    "msg": "a service page (--type) deals no moment: every kind carries one, two on a long page (moments.md)",
    "fix": "deal one (moments.mjs pick --page service --photo) and mount it in its own section",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "moment-none"
    ],
    "wheres": [
      "(the page)"
    ]
  },
  {
    "check": "hero-screen",
    "where": "section#home > div.hero-sky",
    "msg": "the <div> ends at 900px, below the hero's content line at 876px (the 900px screen less 24px) (SR-1)",
    "fix": "keep the hero's content between the nav and 24px above the fold (and the action bar): shorten the picture or the text; a docked strip 96px at most",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "hero-screen"
    ],
    "wheres": [
      "section#home > div.hero-sky"
    ]
  },
  {
    "check": "section-height",
    "where": "section#work \"02/SELECTED WORK作品展示.从产品界面，到视觉表达。每个项目，都回\"",
    "msg": "the section is 1093px tall (1.2 screens), 193px over one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)",
    "fix": "set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "section-height",
      "screen-height"
    ],
    "wheres": [
      "section#work \"02/SELECTED WORK作品展示.从产品界面，到视觉表达。每个项目，都回\"",
      "#work section.selected-work \"02/SELECTED WORK作品展示.从产品界面，到视觉表达\""
    ]
  },
  {
    "check": "section-height",
    "where": "footer#contact \"03/LET’S CONNECT下一个好体验，一起创造。有合适的项目，或想聊聊设\"",
    "msg": "the section is 821px tall (0.9 screens), 79px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)",
    "fix": "set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "section-height"
    ],
    "wheres": [
      "footer#contact \"03/LET’S CONNECT下一个好体验，一起创造。有合适的项目，或想聊聊设\""
    ]
  },
  {
    "check": "section-air",
    "where": "section#work > div.wrap > div.work-toolbar \"APP 设计12活动设计05平面设计0512 个项目 / 持续更新\"",
    "msg": "a bottom border across 100% of the container, between the section's content: sections and their parts are told apart by air and ground, not lines (SR-3)",
    "fix": "take the rule out: sections and their parts are parted by their ground and the air between them",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "section-air"
    ],
    "wheres": [
      "section#work > div.wrap > div.work-toolbar \"APP 设计12活动设计05平面设计0512 个项目 / 持续更新\""
    ]
  },
  {
    "check": "one-section",
    "where": "section#work \"02/SELECTED WORK作品展示.从产品界面，到视觉表达。每个项目，都回\"",
    "msg": "the screen at scroll 2700px (stride 3) shows 105px of section 3 beside section 4: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)",
    "fix": "make each section exactly one screen or two, so a screen shows one section and no neighbour peeks",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "one-section"
    ],
    "wheres": [
      "section#work \"02/SELECTED WORK作品展示.从产品界面，到视觉表达。每个项目，都回\""
    ]
  },
  {
    "check": "container-edges",
    "where": "div#root \"跳转到主要内容QJH.瞿积豪首页关于我作品展示聊聊合作 你好，我是瞿积豪 / U\"",
    "msg": "a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)",
    "fix": "build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "container-edges"
    ],
    "wheres": [
      "div#root \"跳转到主要内容QJH.瞿积豪首页关于我作品展示聊聊合作 你好，我是瞿积豪 / U\""
    ]
  },
  {
    "check": "container-edges",
    "where": "section#home > div.hero-sky",
    "msg": "a child of section 1 beside its .wrap is no valid background layer: not img, picture, video or canvas; z-index -2, not 0 (and 8 more like it: section#home > div.hero-art, \"UI DESIGN /VISUAL DESIGN\", \"你好，我是瞿积豪 / UI DESIGNERUI\") (SR-6)",
    "fix": "build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "container-edges"
    ],
    "wheres": [
      "section#home > div.hero-sky"
    ]
  },
  {
    "check": "container-edges",
    "where": "div.wrap.about-layout > div.about-copy > div:nth-of-type(1) > p.section-label \"01/ABOUT ME\"",
    "msg": "6 text blocks start on a left line at x 778, 711px from the container's left: text starts on the container's left, or on one split line (x 621, 732, 843) (also \"01\", \"你好，我是瞿积豪。\", \"UI 设计师 / 视觉设计师\") (SR-6)",
    "fix": "start the text on the container's left, or on the one split line every split shares",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "container-edges"
    ],
    "wheres": [
      "div.wrap.about-layout > div.about-copy > div:nth-of-type(1) > p.section-label \"01/ABOUT ME\""
    ]
  },
  {
    "check": "container-edges",
    "where": "div.wrap.about-layout > div.about-copy > div:nth-of-type(1) > h2 \"你好，我是瞿积豪。\"",
    "msg": "the h2 starts 711px right of the container's left: every h1 and h2 starts on it, 2px either way (and 1 more like it: x 727) (SR-6)",
    "fix": "start the text on the container's left, or on the one split line every split shares",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "container-edges"
    ],
    "wheres": [
      "div.wrap.about-layout > div.about-copy > div:nth-of-type(1) > h2 \"你好，我是瞿积豪。\""
    ]
  },
  {
    "check": "container-edges",
    "where": "section#about > div.about-visual > img",
    "msg": "a <img> over half the container wide runs 0-1440px, not on the container's lines at 66-1374px (and 2 more like it: section#about > div.about-visual > svg, footer#contact > div.contact-visual > img) (SR-6)",
    "fix": "run the picture or box from the container's left line to its right line, or put it in a row or a split",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "container-edges"
    ],
    "wheres": [
      "section#about > div.about-visual > img"
    ]
  },
  {
    "check": "row-lines",
    "where": "section#home > div.hero-sky",
    "msg": "the <div> ends at 1440px, past the container's right line at 1374px (SR-7)",
    "fix": "end it at the container's right line",
    "widths": [
      1440
    ],
    "from": "consistency",
    "ids": [
      "row-lines"
    ],
    "wheres": [
      "section#home > div.hero-sky"
    ]
  },
  {
    "check": "button-styles",
    "where": "(one screen)",
    "msg": "3 button styles on one screen: pill, fill #5de6f2, outline #5de6f2 (\"探索我的作品\"); pill, outline #eaf4f9 (\"关于我\"); pill, fill #030b15 (\"向下探索\"); the odd one out: \"向下探索\"",
    "fix": "one primary and one secondary button: one shape, one height per size, one label size",
    "widths": [
      390
    ],
    "from": "consistency",
    "ids": [
      "button-styles"
    ],
    "wheres": [
      "(one screen)"
    ]
  },
  {
    "check": "button-styles",
    "where": "(the page)",
    "msg": "3 button styles on the page: pill, fill #5de6f2, outline #5de6f2 x2 (\"探索我的作品\"); pill, outline #eaf4f9 x1 (\"关于我\"); pill, fill #030b15 x1 (\"向下探索\")",
    "fix": "one primary and one secondary button: one shape, one height per size, one label size",
    "widths": [
      390
    ],
    "from": "consistency",
    "ids": [
      "button-styles"
    ],
    "wheres": [
      "(the page)"
    ]
  },
  {
    "check": "copy-actions",
    "where": "section#home > div.wrap.hero-foot > a.scroll-link \"向下探索\"",
    "msg": "3 actions in the hero (\"探索我的作品\", \"关于我\", \"向下探索\"); at most 2",
    "fix": "few actions, one wording: at most 2 in the hero, the main action word for word in nav, hero and close",
    "widths": [
      390
    ],
    "from": "consistency",
    "ids": [
      "copy-actions"
    ],
    "wheres": [
      "section#home > div.wrap.hero-foot > a.scroll-link \"向下探索\""
    ]
  },
  {
    "check": "off-grid",
    "where": "div.work-heading > div > p.section-label > i \"/\"",
    "msg": "left edge at 47px, 23px off the page margin at 24px (20 elements, like span)",
    "fix": "move it onto the page margin, or the column edge its section uses",
    "widths": [
      390
    ],
    "from": "consistency",
    "ids": [
      "off-grid"
    ],
    "wheres": [
      "div.work-heading > div > p.section-label > i \"/\""
    ]
  },
  {
    "check": "off-grid",
    "where": "div.wrap.contact-wrap > div.contact-main > p.section-label > i \"/\"",
    "msg": "left edge at 47px, 23px off the page margin at 24px (20 elements, like span)",
    "fix": "move it onto the page margin, or the column edge its section uses",
    "widths": [
      390
    ],
    "from": "consistency",
    "ids": [
      "off-grid"
    ],
    "wheres": [
      "div.wrap.contact-wrap > div.contact-main > p.section-label > i \"/\""
    ]
  },
  {
    "check": "menu-toggle",
    "where": "header.nav > div.wrap.nav-inner > div.nav-actions > button.motion-toggle:nth-of-type(1) \"暂停页面动效\"",
    "msg": "the menu button (\"暂停页面动效\") has no aria-expanded: a screen reader cannot tell the menu is open or shut",
    "fix": "use the starter's button: <button class=\"nav__toggle\" type=\"button\" aria-expanded=\"false\" aria-label=\"Menu\">; system.js flips it",
    "widths": [
      390
    ],
    "from": "consistency",
    "ids": [
      "menu-toggle"
    ],
    "wheres": [
      "header.nav > div.wrap.nav-inner > div.nav-actions > button.motion-toggle:nth-of-type(1) \"暂停页面动效\""
    ]
  },
  {
    "check": "edge-left",
    "where": "#home a.scroll-link \"向下探索\"",
    "msg": "starts at x 1265.8; the lines are 66.2 and the column starts",
    "fix": "start it on the .wrap left line",
    "widths": [
      1440,
      390
    ],
    "from": "layout",
    "ids": [
      "edge-left"
    ],
    "wheres": [
      "#home a.scroll-link \"向下探索\""
    ]
  },
  {
    "check": "edge-left",
    "where": "#about div.about-copy \"01/ABOUT ME你好，我是瞿积豪。UI 设计师 / 视觉设\"",
    "msg": "starts at x 720; the lines are 66.2 and the column starts",
    "fix": "start it on the .wrap left line",
    "widths": [
      1440
    ],
    "from": "layout",
    "ids": [
      "edge-left"
    ],
    "wheres": [
      "#about div.about-copy \"01/ABOUT ME你好，我是瞿积豪。UI 设计师 / 视觉设\""
    ]
  },
  {
    "check": "edge-left",
    "where": "#work p \"Zhonghuan · Cloud workspace\"",
    "msg": "starts at x 93.2; the lines are 66.2 and the column starts",
    "fix": "start it on the .wrap left line",
    "widths": [
      1440,
      390
    ],
    "from": "layout",
    "ids": [
      "edge-left"
    ],
    "wheres": [
      "#work p \"Zhonghuan · Cloud workspace\""
    ]
  },
  {
    "check": "edge-left",
    "where": "#work h3 \"中环检测云系统\"",
    "msg": "starts at x 93.2; the lines are 66.2 and the column starts",
    "fix": "start it on the .wrap left line",
    "widths": [
      1440,
      390
    ],
    "from": "layout",
    "ids": [
      "edge-left"
    ],
    "wheres": [
      "#work h3 \"中环检测云系统\""
    ]
  },
  {
    "check": "edge-left",
    "where": "#work p \"Zhongkui · Village discovery\"",
    "msg": "starts at x 762; the lines are 66.2 and the column starts",
    "fix": "start it on the .wrap left line",
    "widths": [
      1440,
      390
    ],
    "from": "layout",
    "ids": [
      "edge-left"
    ],
    "wheres": [
      "#work p \"Zhongkui · Village discovery\""
    ]
  },
  {
    "check": "edge-left",
    "where": "#work h3 \"苍南中魁村小程序\"",
    "msg": "starts at x 762; the lines are 66.2 and the column starts",
    "fix": "start it on the .wrap left line",
    "widths": [
      1440,
      390
    ],
    "from": "layout",
    "ids": [
      "edge-left"
    ],
    "wheres": [
      "#work h3 \"苍南中魁村小程序\""
    ]
  },
  {
    "check": "sparse",
    "where": "#about section.about-section \"01/ABOUT ME你好，我是瞿积豪。UI 设计师 / 视觉设\"",
    "msg": "its content fills 36% of its screen; merge it or give it its visual (0.55 is the aim)",
    "fix": "fill the section or make it a screen shorter",
    "widths": [
      1440,
      390
    ],
    "from": "layout",
    "ids": [
      "sparse"
    ],
    "wheres": [
      "#about section.about-section \"01/ABOUT ME你好，我是瞿积豪。UI 设计师 / 视觉设\""
    ]
  },
  {
    "check": "screen-height",
    "where": "#about section.about-section \"01/ABOUT ME你好，我是瞿积豪。UI 设计师 / 视觉设\"",
    "msg": "1030px, 1.22 screens; a section is exactly one or two (--h), or on a phone at least one that its content fills",
    "fix": "make the section exactly one or two screens (--h: 1 or 2)",
    "widths": [
      390
    ],
    "from": "layout",
    "ids": [
      "screen-height"
    ],
    "wheres": [
      "#about section.about-section \"01/ABOUT ME你好，我是瞿积豪。UI 设计师 / 视觉设\""
    ]
  }
]
```

## 保留的通用检查WARN

这些记录主要与指定设计稿的按钮数量、排版和框架结构有关，保持原始结果供复查。

```json
[
  {
    "width": 1440,
    "check": "copy-headline",
    "target": "section#home > div.wrap.hero-content > h1",
    "message": "the h1 has 0 words (2 to 8 read at a glance)"
  },
  {
    "width": 1440,
    "check": "copy-actions",
    "target": "(the page)",
    "message": "the main action \"探索我的作品\" does not read word for word the same in the closing section"
  },
  {
    "width": 1440,
    "check": "off-grid",
    "target": "div.wrap.about-layout > div.about-copy > div:nth-of-type(1) > h2",
    "message": "the section's heading starts at 778px, 712px off the page margin (66px), and no other section starts there"
  },
  {
    "width": 1440,
    "check": "links",
    "target": "header.nav > div.wrap.nav-inner > div.nav-actions > a.button.nav-contact",
    "message": "\"聊聊合作\" goes to #contact, in the footer"
  },
  {
    "width": 1440,
    "check": "nav-family",
    "target": "div#root > header.nav",
    "message": "the nav's links come in 2 sizes (14, 16px)"
  },
  {
    "width": 1440,
    "check": "nav-family",
    "target": "div#root > header.nav",
    "message": "the nav changes form as the page scrolls: its fill changes from none to #030b15"
  },
  {
    "width": 1440,
    "check": "nav-labels",
    "target": "div#root > header.nav > div.wrap.nav-inner > a.wordmark",
    "message": "\"QJH. 瞿积豪\" opens a section headed \"让复杂的产品 拥有简单的体验。\""
  },
  {
    "width": 1440,
    "check": "visual-caption",
    "target": "section#home > div.wrap.hero-foot > p",
    "message": "a small 12px line is laid over the lower half of the background picture hero-sky.webp: \"UI DESIGN / VISUAL DESIGN\"; no caption or description under any image, render or visual (house rule)"
  },
  {
    "width": 1440,
    "check": "visual-caption",
    "target": "section#home > div.wrap.hero-foot > p",
    "message": "a small 12px line is laid over the lower half of the picture hero.webp: \"UI DESIGN / VISUAL DESIGN\"; no caption or description under any image, render or visual (house rule)"
  },
  {
    "width": 1440,
    "check": "hero-enter",
    "target": "section#home",
    "message": "the hero does not enter on load: no head line setting html.m-enter (motion.md, The hero's entrance)"
  },
  {
    "width": 1440,
    "check": "moment-none",
    "target": "(the page)",
    "message": "a service page (--type) deals no moment: every kind carries one, two on a long page (moments.md)"
  },
  {
    "width": 1440,
    "check": "skip-link",
    "target": "div#root > a.skip-link",
    "message": "the first Tab stop is \"跳转到主要内容\", not a skip link: a keyboard user tabs through the whole nav on every visit"
  },
  {
    "width": 1440,
    "check": "share-meta",
    "target": "head",
    "message": "the head lacks twitter:card: a shared link shows no picture or title of its own"
  },
  {
    "width": 1440,
    "check": "section-air",
    "target": "section#about",
    "message": "the content fills 48.7% of the section's height (439 of 900px): 55% or more (40% WARN) (SR-3)"
  },
  {
    "width": 390,
    "check": "tap-size",
    "target": "section#home > div.wrap.hero-foot > a.scroll-link",
    "message": "a 93x42px tap target: under the 44px a phone needs"
  },
  {
    "width": 390,
    "check": "tap-size",
    "target": "footer#contact > div.wrap.contact-wrap > div.contact-main > a.contact-email",
    "message": "a 123x32px tap target: under the 44px a phone needs"
  },
  {
    "width": 390,
    "check": "heading-scale",
    "target": "div.wrap > div.work-heading > div > h2",
    "message": "h2 headings in 2 sizes, 29px (\"你好，我是瞿积豪。\") to 34px (x1.17)"
  },
  {
    "width": 390,
    "check": "photo-set",
    "target": "div.project-grid.home-project-grid > a.project-card:nth-of-type(2) > div.project-image > img",
    "message": "2 photographs in more than one look: warm and cool photographs mixed (b* -29 to +32); the odd one out is cover.webp"
  },
  {
    "width": 390,
    "check": "nav-family",
    "target": "div#root > header.nav",
    "message": "the nav changes form as the page scrolls: its fill changes from none to #030b15"
  }
]
```

## 当前实际范围

提供本地预览与静态构建，未部署公网，未接入在线上传后台。机器人采用用户静态原图进行网页入场与视差编排；尚无角色关节视频或连续帧素材。后续项目按README的目录和配置规则继续补充，真实背景、职责和成果可进一步完善。
