## MODIFIED Requirements

### Requirement: 博导已有推荐文章时给出明确提示而非报错
后台生成教授推荐文章命中防重复闸门时，系统 SHALL 以非错误的方式提示用户「该博导已有文章」，并提供编辑/预览入口，而非显示红色「生成失败」。

#### Scenario: 选中已有文章的博导
- **WHEN** 用户在教授推荐弹窗选中一位已有 `professor_spotlight` 文章的博导并点击生成
- **THEN** 后端 SHALL 返回 HTTP 409，响应体包含 `code: 'ALREADY_EXISTS'`、`postId`、`slug`、`status` 以及 `title`（取自 `title_zh`）
- **AND** 后端 SHALL NOT 调用 LLM、SHALL NOT 扣积分
- **AND** 前端 SHALL 显示琥珀色提示框「这位博导已经有推荐文章了，不会重复生成」及《标题》· 状态，提供「编辑文章」「预览」两个入口，而非红色「生成失败」

#### Scenario: 文章状态中文映射
- **WHEN** 提示框展示文章状态
- **THEN** `published` 显示「已发布」、`draft` 显示「草稿」、`scheduled` 显示「定时发布」，其他值原样显示；`title` 为空时只显示状态

#### Scenario: 切换目标或重新发起生成时清空提示
- **WHEN** 用户重新搜索、换一个、随机推荐、选中另一位博导、开始新一次生成或返回重新搜索
- **THEN** 前端 SHALL 清空「已有文章」提示（`existingPost` 置空）

#### Scenario: 真正失败仍提示重试
- **WHEN** 生成因非防重复原因失败且响应无明确 `error`
- **THEN** 前端兜底文案 SHALL 显示「生成失败，请稍后重试」
