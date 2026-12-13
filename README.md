# 开源模型演进图谱 · Open Model Atlas

聚焦**中国开源大模型**演进脉络的交互式图谱网站（DeepSeek、Qwen、GLM、Kimi、MiniMax、MiMo），采用纯静态 React + TypeScript + Vite + Tailwind CSS 构建，可直接零服务器成本托管至 **GitHub Pages**。

## 本地运行

```bash
npm install
npm run dev
```

## 静态构建

```bash
npm run typecheck
npm run build
```

构建产物位于 `dist/`，配置了 `base: './'` 与 Hash 状态路由，适用于任意子路径或根域名托管。

## GitHub Pages 部署

本项目为纯静态站点，支持两种方式部署到 GitHub Pages：

1. **直接托管 `gh-pages` 分支**（无需 `workflow` 令牌权限）：在仓库 **Settings → Pages → Build and deployment** 中选择 `Deploy from a branch`，分支选择 `gh-pages` / `/ (root)`。
2. **GitHub Actions 自动构建**：如需每次推送 `main` 自动构建，可将 [docs/github-pages-workflow.yml](docs/github-pages-workflow.yml) 复制到 `.github/workflows/deploy.yml`（需 GitHub 网页端添加或本地授权 `workflow` 权限后推送），并在 Pages 设置中选择 **GitHub Actions**。
