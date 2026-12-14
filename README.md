# 瞿积豪 · UI 设计作品集

React 19 + Vite，使用 GSAP / ScrollTrigger 管理入场与滚动动画。沿用首页 v2 设计稿与 `IP/` 的深空机器人形象，最大版心 1700px，支持桌面、平板、手机和系统减少动态效果。

## 运行与构建

```bash
pnpm install
node scripts/restore-pages-documents.mjs
pnpm dev
```

预览地址为 `http://localhost:5173/`。生产构建运行 `pnpm build`，检查构建产物运行 `pnpm preview`。也可使用 npm 的对应命令。

项目是静态网站，哈希路由可以直接访问、刷新和使用浏览器前进后退；不需要服务端路径重写。首次克隆后先运行上述 PDF 还原命令，再启动预览或构建。

## 已接入的作品

原始 `作品/` 中的 21 个项目目录，整理为 22 个独立展示案例，共 1067 张图片、2 份 PDF。PSD 源文件保留在原目录中，不作为浏览器图片加载。原图没有被修改。

- APP / 小程序：12 个案例。
- 活动设计：5 个案例。
- 平面设计：5 个案例。
- 运动健身小程序：紫色版、黄色版使用独立入口和封面，图片完全分开。紫色版 104 张页面和 1 张标志；黄色版 15 张页面。
- 苍南中魁村：56 张小程序页面、12 个功能图标、16 张视觉素材；默认展示页面，封面与精选画面不使用 icon，类型切换和大图前后切换均按分类隔离。

## 页面与交互

- 首页：以「你好，我是瞿积豪」介绍身份，保留机器人入场、个人介绍与工作经历；作品采用紧凑多列展示，底部联系区使用邮箱和联系方式。
- 作品集下载：在首页“作品展示”右上方提供 PDF 下载按钮，文件位于 `public/downloads/qjh-portfolio.pdf`，下载名称为“瞿积豪-作品集.pdf”；更新作品集时替换该文件即可。
- `/#works`：全部作品、分类筛选、项目搜索和空状态。
- `/#project/zhonghuan-cloud`：项目概览、精选横向序列、设计图搜索、分批加载、大图阅读、下一个项目。
- `/#project/sports-community`：运动健身小程序紫色版。
- `/#project/sports-community-yellow`：运动健身小程序黄色版。
- `/#project/zhongkui-village`：中魁村页面、图标及视觉素材分组。

按钮有轻微磁吸、缓动回弹和流光反馈；首屏有逐行逐字、模糊揭示和机器人探头；第二屏有人物场景入场与触点反馈；滚动有轻微人物视差、阅读进度与内容揭示。详情图片序列支持横向浏览和吸附；侧边目录在阅读区固定。大图支持左右箭头、Esc 关闭、窗口适配和放大。顶部动效开关会记住设置，系统减少动态效果优先。

2026-12-11 作品区更新：宽屏四列、最多八张卡片同屏；中等屏幕三列六张，平板及常见手机两列四张，小屏手机一列两张。较小分类按完整行展示。卡片进入视口时，两排按相反方向交错揭示；悬停有轻微上浮、封面缩放与流光。作品区可见且闲置6秒后自动错峰换组；鼠标停在卡片上、键盘焦点进入作品区、页面离屏、标签页隐藏、手动暂停或关闭页面动效时停止。上一组、下一组及暂停按钮均可手动使用，减少动态效果下保留静态翻页。相关实现位于 `src/WorkShowcase.jsx` 和 `src/work-showcase.css`，专项验证使用 `node scripts/check-work-showcase.mjs`，结果在 `output/portfolio/showcase/`。

动画使用现有静态机器人原图在网页中编排，不是 AI 生成的角色关节动画视频。未提供连续帧素材，因此不伪造图片帧序列；后续可替换人物视觉层。保留原生滚轮滚动，不劫持用户的阅读速度。

## 后续添加作品

1. 将新项目素材放入 `作品/APP小程序/项目名`、`作品/活动设计/项目名` 或 `作品/平面设计/项目名`。
2. 在 `portfolio.config.mjs` 添加项目配置。
3. 运行 `pnpm assets`，再运行 `pnpm dev` 或 `pnpm build`。

```js
{
  folder: 'APP小程序/项目名',
  id: 'unique-project-id',
  title: '项目名称',
  en: 'Project · A short label',
  description: '基于真实内容的项目介绍。',
  color: '#e1eaf2', // 只影响作品封面底色
  cover: '首页.png',
  picks: ['首页.png', '详情.png', '我的.png']
}
```

每个配置项自动生成封面、作品库入口和完整详情页。素材分组与运动版本规则在 `asset-rules.mjs` 中，均为人工核对原图后的显式规则，不依赖不可靠的颜色猜测。修改分组后再次运行 `pnpm assets`。

页面素材写入 `public/portfolio/`，数据写入 `src/generated/portfolio.json`，自动生成的 JSON 无需手动维护。导入记录在 `output/portfolio/import-report.json`。个人信息和经历在 `src/data.js`，公开简历为 `public/resume.txt`，当前姓名已按用户修正为「瞿积豪」。

## 浏览器验证

`scripts/check-site.mjs` 使用 Playwright。当前 Codex 环境会复用运行时提供的 Playwright 和 `.browser/` 中的 Chromium；其他环境需要先安装 Playwright 与对应浏览器。运行 `pnpm check`；可用 `PORTFOLIO_URL` 指定验证地址。

基础版验收截图和结果写入 `output/portfolio/verification/`，验证范围见 `verification.md`；作品卡片更新的专项结果位于 `output/portfolio/showcase/`，说明见 `verification-showcase.md`。动效实现参考 [GSAP React 文档](https://gsap.com/resources/React/) 和 [ScrollTrigger 文档](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)。

已配置 GitHub Pages 自动构建和发布，部署步骤、PDF 分片还原和仓库子目录验证见 [PUBLISHING.md](PUBLISHING.md)。网站尚未接入在线上传后台；后续可以继续补充每个项目的实际背景、职责、设计过程和项目成果。
