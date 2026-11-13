# professor-article-exists-notice — 博导已有文章时给出明确提示，不再显示「生成失败」

## 现象

后台 博客管理 → 教授推荐 → 生成推荐文章，选中已经有文章的博导（例：Xiuping Jia，已有已发布文章）时，弹窗只显示红字「生成失败」，让人误以为系统出错。

## 根因

`app/api/blog/generate-professor/route.ts` 的 Step 0 防重复检查命中后，返回 HTTP 409，响应体只有：

```json
{ "code": "ALREADY_EXISTS", "postId": "...", "slug": "...", "status": "..." }
```

没有 `error` 字段。而前端 `app/dashboard/koala/blog/page.tsx` 的 `generateArticle()` 只认 `data.success` / `data.error`，于是落到兜底文案「生成失败」，并以红色错误样式呈现。

防重复机制本身是正确的（命中时不调用 LLM、不扣积分），不应改动。本次只改「提示信息」：让用户看到这是「已有文章」而非「出错」，并提供编辑/预览入口。

## 修复方向

1. **后端**：409 响应体增加 `title`（取自 `title_zh`），供前端展示文章标题。防重复查询、状态码、命中即返回的逻辑全部保持不变。
2. **前端**：`generateArticle()` 在判断 `data.success` 之前先处理 409 + `ALREADY_EXISTS`，设置 `existingPost` 状态并回到 search 步骤；弹窗新增一个琥珀色（非红色）提示框，显示「这位博导已经有推荐文章了，不会重复生成」+ 文章标题与状态 + 「编辑文章」「预览」两个入口。
3. 兜底文案「生成失败」改为「生成失败，请稍后重试」。

## 涉及文件

- `app/api/blog/generate-professor/route.ts` —— 仅改 Step 0。
- `app/dashboard/koala/blog/page.tsx` —— 仅改教授推荐弹窗 `ProfessorSpotlightModal`。

## 非目标

- 不改防重复机制本身（命中仍然 409、不调用 LLM、不扣积分）。
- 不改文章生成、翻译、SEO、封面图、身份验证等任何其他逻辑。
- 不改博客管理页其他部分。
- 不做部署或生产写操作（部署后自行验证）。
