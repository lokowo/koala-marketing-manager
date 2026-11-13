## 1. 后端：409 响应补充 title

- [x] 1.1 Step 0 防重复查询的 `.select` 增加 `title_zh`
- [x] 1.2 409 响应体增加 `title: existingArticle.title_zh`，其余字段与逻辑不变

## 2. 前端：处理 ALREADY_EXISTS

- [x] 2.1 新增 state `existingPost`
- [x] 2.2 `generateArticle()` 在判断 `data.success` 前处理 409 + `ALREADY_EXISTS`：set `existingPost`、`setStep('search')`、return
- [x] 2.3 兜底文案「生成失败」改为「生成失败，请稍后重试」

## 3. 前端：琥珀色提示框 UI

- [x] 3.1 在 `{error && ...}` 旁新增 amber 提示框，仅当 `existingPost` 非空时显示
- [x] 3.2 第一行加粗提示 + 第二行《标题》· 状态（published→已发布 / draft→草稿 / scheduled→定时发布 / 其他原样 / 空标题只显示状态）
- [x] 3.3 「编辑文章」「预览」两个 Link 入口，适配浅/深色模式

## 4. 前端：清空提示时机

- [x] 4.1 在重新搜索 / 换一个 / 随机推荐 / 选中另一位博导 / 开始新一次生成 / 返回重新搜索 等处同步 `setExistingPost(null)`

## 5. 验证

- [x] 5.1 `npx tsc --noEmit` 无新增类型错误
- [x] 5.2 `npm run lint` 无新增错误
- [x] 5.3 `npm run build` 通过
- [x] 5.4 代码阅读确认 route.ts 命中已存在时仍在调用 LLM / 扣积分之前 return（防重复逻辑未被破坏）
