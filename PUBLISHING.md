# GitHub Pages 发布

网站为 React + Vite 静态构建，详情页使用哈希路由，不需要服务器路由重写。Vite 使用相对 base，图片、简历和 PDF 通过 `src/asset-url.js` 处理，因此可部署在 GitHub Pages 的仓库子目录中。

## 自动发布

仓库启用 GitHub Pages 后，将 Source 设置为 GitHub Actions。`.github/workflows/pages.yml` 会在推送 `main` 时安装依赖、还原项目 PDF、构建 `dist` 并发布。也可在 Actions 中手动触发。

原始 `作品/`、`IP/`、生成过程素材、浏览器环境与本地工具不上传。网站实际使用的 WebP、简历、项目数据和源代码保存在仓库中，克隆后可以直接构建。

## 大型 PDF

两份原始 PDF 总计约217 MiB。为满足普通 Git 仓库的单文件限制，完整字节拆分保存在 `.pages-assets/documents/`；每片不超过32 MiB。`scripts/restore-pages-documents.mjs` 在构建前校验每片及整份文件的 SHA-256，并还原至 `public/portfolio/wenzhou-opc/`。原始内容没有压缩或重绘，网站中的 PDF 查看链接保持不变。

在新克隆的目录中构建：

```bash
pnpm install --frozen-lockfile
node scripts/restore-pages-documents.mjs
pnpm build
```

如更新本地 PDF，先更新 `public/portfolio/wenzhou-opc/` 中的副本，再运行：

```bash
node scripts/pack-pages-documents.mjs
```

提交新的分片和 manifest 后，下一次发布会自动还原更新后的 PDF。

## 验证

```bash
node scripts/check-pages.mjs
```

默认在本机以 `/qjh-design-portfolio/` 子路径运行生产构建验证，无开发服务器的自动路径回退。检查首页、图片、详情刷新、图标、简历和原始 PDF。也可通过 `PAGES_URL` 环境变量检查已发布的真实地址。

验证结果和截图写入 `output/portfolio/pages/`，不进入发布仓库。发布网页总大小约354 MiB，低于 GitHub Pages 的1 GiB站点限制。

官方依据：[Vite GitHub Pages 部署](https://vite.dev/guide/static-deploy.html#github-pages)、[GitHub Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)。
