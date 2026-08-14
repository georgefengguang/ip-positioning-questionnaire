# IP Positioning Questionnaire

公开访问的个人 IP 定位问卷。访客可以分步填写定位材料、生成适用于 Codex skill 的结构化文本，并在明确授权后将答案提交到私有 Neon Postgres 数据库。

## 功能

- 五步响应式问卷与本地草稿保存
- 必填校验、隐私授权与反垃圾蜜罐
- Vercel Serverless Function 私有写入
- 管理员口令保护的 CSV 导出
- Markdown 下载、复制和打印

## 环境变量

在 Vercel Project Settings 中配置：

- `DATABASE_URL`：由 Vercel Marketplace 中的 Neon 集成提供
- `ADMIN_TOKEN`：自行生成的高强度随机管理员口令

不要把真实环境变量提交到 GitHub。

## 本地检查

```bash
npm install
npm test
```

静态页面可以使用任意本机服务器预览；数据库提交需在配置环境变量的 Vercel 环境中验证。

## 管理员导出

部署后访问 `/admin.html`，输入 `ADMIN_TOKEN` 下载最新 5000 条问卷数据。管理员页面不会保存口令。

## 隐私

填写中的草稿保存在访客浏览器；只有点击“提交问卷答案”后，经过允许字段过滤的问卷内容才会写入私有数据库。公开仓库不包含问卷答案、数据库连接串或管理员口令。
