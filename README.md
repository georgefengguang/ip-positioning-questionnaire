# IP Positioning Questionnaire

公开访问的个人 IP 定位问卷。访客可以分步填写定位材料、生成适用于 Codex skill 的结构化文本，并在明确授权后将答案提交到 CloudBase PostgreSQL。

## 功能

- 五步响应式问卷与本地草稿保存
- 必填校验、隐私授权与反垃圾蜜罐
- CloudBase PostgreSQL RLS 只写权限
- 答案仅能在 CloudBase 控制台查询或导出
- Markdown 下载、复制和打印

## CloudBase 资源

- 环境：`mukzin-d8guiv8ub24077e1e`
- PostgreSQL 表：`public.ip_questionnaire_submissions`
- 静态托管：`https://mukzin-d8guiv8ub24077e1e-1468671722.tcloudbaseapp.com`

前端使用 CloudBase Publishable Key，以数据库 `anon` 角色提交；RLS 只授予 INSERT，不授予 SELECT、UPDATE 或 DELETE。

## 本地检查

```bash
npm install
npm test
npm run build
```

静态页面可以使用任意本机服务器预览；数据库提交需在已部署的 CloudBase 环境中验证。

发布构建产物：

```bash
tcb hosting deploy ./dist --env-id mukzin-d8guiv8ub24077e1e
```

## 管理员导出

登录 CloudBase 控制台，在 PostgreSQL 数据库中查询或导出 `public.ip_questionnaire_submissions`。公开站点不部署管理页面。

## 隐私

填写中的草稿保存在访客浏览器；只有点击“提交问卷答案”后，经过允许字段过滤的问卷内容才会写入私有数据库。公开仓库不包含问卷答案、数据库连接串或管理员口令。
