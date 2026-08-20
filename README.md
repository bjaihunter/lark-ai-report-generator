# AI 周报生成器 (Weekly Report Generator)

飞书多维表格（Lark Bitable）边栏插件 · Sidebar Plugin

[English](#english) | [中文](#中文)

## 中文

### 功能

- **选择数据表**：从当前多维表格中选择任意数据表
- **读取字段数据**：自动读取选中表的字段与记录
- **生成结构化周报**：基于表格数据生成 Markdown 格式周报（工作完成情况、数据统计等）
- **一键复制**：生成结果可一键复制，直接粘贴到飞书文档 / 群聊

### 适用场景

- 项目周报 / 工作总结自动化
- 数据表 → 汇报文档的快速转换
- 团队日常汇报提效

### 技术栈

- TypeScript + Vite + jQuery
- 官方 SDK：[@lark-base-open/js-sdk](https://www.npmjs.com/package/@lark-base-open/js-sdk)

### 构建

```bash
npm install
npm run build   # 产物输出到 dist/
```

### 使用方式（多维表格「自定义插件」）

1. 将 `dist/` 部署到任意静态托管（如 GitHub Pages / Vercel / Cloudflare Pages）
2. 打开多维表格 → 右上角「插件」→「添加自定义插件」
3. 填入部署后的 URL 即可使用

## English

### Features

- **Select table**: Choose any table in the current Bitable
- **Read fields**: Auto-load fields and records of the selected table
- **Generate weekly report**: Produce a structured Markdown report from table data
- **Copy with one click**: Copy the result and paste into Feishu Docs / chats

### Stack

- TypeScript + Vite + jQuery
- Official SDK: [@lark-base-open/js-sdk](https://www.npmjs.com/package/@lark-base-open/js-sdk)

### Build

```bash
npm install
npm run build   # output to dist/
```

### Usage (Bitable "Custom Plugin")

1. Deploy `dist/` to any static hosting (GitHub Pages / Vercel / Cloudflare Pages)
2. Open a Bitable table → "Plugins" → "Add custom plugin"
3. Paste the deployed URL

---

Author: [bjaihunter](https://github.com/bjaihunter) · License: MIT
