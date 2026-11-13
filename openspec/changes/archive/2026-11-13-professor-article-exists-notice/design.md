## Context

教授推荐文章生成有一道 Step 0 防重复闸门：同一教授（`category='professor_spotlight'` + `professor_id`）已有文章时直接返回 409，不调用 LLM、不扣积分。该 409 响应体不含 `error` 字段，而前端只识别 `data.success` / `data.error`，导致命中防重复时落到兜底红字「生成失败」，与真正的错误无法区分。

## Goals / Non-Goals

**Goals:**
- 选中已有文章的博导时，弹窗明确提示「已有文章、不会重复生成」，而非红色「生成失败」。
- 提供直达「编辑文章」「预览」的入口。
- 保持防重复机制完全不变（命中仍 409、不调用 LLM、不扣积分）。

**Non-Goals:**
- 不改防重复判定条件、状态码、返回时机。
- 不改文章生成 / 翻译 / SEO / 封面图 / 身份验证逻辑。
- 不改博客管理页其他部分。

## Decisions

### D1: 409 响应补充 title（后端最小改动）
Step 0 的 `.select('id, slug, status')` 增补 `title_zh`，409 响应体增加 `title: existingArticle.title_zh`。仅为前端展示文章标题服务，不影响任何既有字段与控制流。

### D2: 前端在 success 判断之前拦截 ALREADY_EXISTS
`generateArticle()` 读到 `res.status === 409 && data.code === 'ALREADY_EXISTS'` 时，写入 `existingPost` 状态、`setStep('search')` 并 return，不再走 `data.success` / `data.error` 分支，从而不会落到兜底「生成失败」。

### D3: 琥珀色提示框，而非红色错误
「已有文章」是正常业务状态不是错误，用 amber 配色（`bg-amber-50 border-amber-300 text-amber-800`，深色 `dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-200`），与红色 `error` 区分。提示框含文章标题、状态中文映射，以及「编辑文章」`/dashboard/koala/blog/edit?id={id}`、「预览」`?mode=preview` 两个 `next/link` 入口。

### D4: 清空 existingPost 的时机
在用户重新搜索、换一个、随机推荐、选中另一位博导、开始新一次生成、返回重新搜索等所有会改变目标教授或重新发起生成的位置，同步 `setExistingPost(null)`（与既有 `setError('')` 并列）。弹窗本身随 `showProfModal` 条件挂载，关闭即卸载、状态自然重置。

### D5: 兜底文案微调
真正失败路径的兜底文案从「生成失败」改为「生成失败，请稍后重试」，保留原有 `data.error` / `data.details` 逻辑不变。
