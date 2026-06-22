# 知晓记 — 设计执行方案

> **版本**：V2.0
> **日期**：2026-06-22
> **配合文档**：zhixiaoji-design-style.md（设计风格）/ 交互设计规范.md（交互稿）
> **设计文件**：docs/UXDesign/design.pen
> **执行阶段**：SOP 第 7 步正式设计的预规划

---

## 决策规则

### 填充方式决策

本项目设计风格为 **暖纸素描手绘风（Sketch Hand-Drawn）**，根据 design-execution-plan SKILL §3.1：

| 元素类型 | 填充方式 | 说明 |
|---------|---------|------|
| L1 页面背景 | **背景图片**（暖纸纹理） | 全局共用 `bg-l1-main`，手绘纸质感 |
| L2-L4 页面背景 | **背景图片**（暖纸纹理） | 同 `bg-l1-main`，保持全站统一 |
| 容器/卡片背景 | **纯色** `#FFFFFF` | 卡片本身用白底，靠描边+硬偏移阴影体现手绘感 |
| 导航栏/TabBar | **纯色** `#FDFBF7` | 与页面背景同色，无毛玻璃 |
| 选项卡/分组背景 | **纯色** `#FFFFFF` | 白底+描边 |
| 装饰元素 | **AI 生图**（手绘装饰） | 角落点缀、空状态插画 |
| 功能图标 | **Lucide 图标** + 后续 AI 替换 | 先用 Lucide，后续统一替换手绘线稿 |

> **核心原则**：手绘风的"手绘感"通过**描边 + 不对称圆角 + 硬偏移阴影 + 手写字体**实现，而非通过背景纹理图片。因此仅 L1 页面背景使用一张暖纸纹理图，其余元素以纯色+描边为主，保证小程序渲染性能。

### 复用原则

- 同一层级所有页面共用同一张背景图
- 同类型卡片共用同一组件实例（reusable）
- 所有功能图标在同一批次生成，保证风格一致

---

## 表 1：页面总览表

| 层级 | 页面名 | 核心功能 | 复用组件 | 专属元素 |
|:---:|--------|---------|---------|---------|
| L1 | 首页 | 学习仪表盘、积分任务、推荐 | tab-bar-nav / nav-bar-home / card-resume / card-points-tasks / card-review-reminder / card-quick-entry / card-recommend | hero-banner |
| L1 | 学习页 | 知识分类导航、学习进度 | tab-bar-nav / nav-bar-title / card-progress-overview / card-category | — |
| L1 | 练习页 | 6 种练习入口 | tab-bar-nav / nav-bar-title / card-practice-entry | — |
| L1 | 我的 | 个人中心、入口聚合 | tab-bar-nav / nav-bar-title / card-user-profile / grid-entry-core / list-entry-more | avatar |
| L2 | 分类详情（科目列表） | 科目卡片列表 | nav-bar-back / card-subject-three-zone | lock-icon |
| L3 | 科目详情（章节+课程） | 章节手风琴+课程列表 | nav-bar-back / card-chapter / list-item-lesson | accordion |
| L4 | 课程内容页 | 课程正文+底部操作 | nav-bar-back / content-article / bar-lesson-nav / btn-feedback | — |
| L2+ | 答题页（多入口复用） | 答题交互 | nav-bar-back / card-question / list-option / btn-confirm | — |
| L3+ | 答题结果页（多入口复用） | 成绩+错题分布 | nav-bar-back / card-score / card-error-distribution / btn-result | — |
| L2 | 错题本 | 错题列表+重练 | nav-bar-back / stats-bar / tab-filter / list-item-question / btn-bottom | — |
| L2 | 复习日历 | 月历+任务列表 | nav-bar-back / calendar-month / list-item-review-task | — |
| L2 | 固定练习-科目选择 | 科目卡片列表 | nav-bar-back / card-subject-three-zone | — |
| L2 | 综合测验 | 测验介绍+评分规则 | nav-bar-back / card-quiz-info / card-scoring-rules / btn-bottom | lock-state |
| L2 | 学科考试 | 考试科目列表 | nav-bar-back / card-exam-three-zone | — |
| L2 | 积分明细 | 积分流水列表 | nav-bar-back / card-points-balance / list-item-points-record | — |
| L2 | 排行榜 | 颁奖台+列表 | nav-bar-back / tab-ranking / podium-top3 / list-item-ranking | — |
| L2 | 我的书桌 | 3D/2D 书桌场景 | nav-bar-back | WebView 容器 |
| L2 | 成就页 | 成就列表+分类 | nav-bar-back / tab-category / card-achievement | lock-icon |
| L2 | 邀请好友 | 邀请进度+记录 | nav-bar-back / card-invite-progress / list-item-invite-record / btn-bottom / poster-invite | — |
| L2 | 学习统计 | 数据概览+科目进度 | nav-bar-back / card-stats-overview / card-subject-progress | — |
| L2 | 收藏列表 | 收藏课程列表 | nav-bar-back / card-favorite-three-zone | empty-state |
| L2 | 编辑资料 | 头像+资料编辑 | nav-bar-back / avatar-editable / list-item-field / btn-bottom | — |
| L2 | 设置 | 设置项列表 | nav-bar-back / list-item-setting / btn-logout | — |

---

## 表 2：复用组件清单表

| 组件ID | 组件名 | 类型 | 出现页面 | 设计规范引用 |
|--------|--------|------|---------|-------------|
| tab-bar-nav | 底部导航栏（4 Tab） | 导航 | 所有 L1 页面 | 设计风格 §4 组件规范 |
| nav-bar-home | 首页顶部栏（头像+昵称+积分） | 导航 | 首页 | 设计风格 §4 组件规范 |
| nav-bar-title | 标题导航栏 | 导航 | 学习/练习/我的 | 设计风格 §4 组件规范 |
| nav-bar-back | 返回导航栏 | 导航 | 所有 L2-L4 页面 | 设计风格 §4 组件规范 |
| card-resume | 今日续学卡片 | 容器 | 首页 | 设计风格 §4 圆角/阴影 |
| card-points-tasks | 今日可获积分+任务卡片 | 容器 | 首页 | 设计风格 §4 圆角/阴影 |
| card-review-reminder | 待复习提醒条 | 容器 | 首页 | 设计风格 §4 圆角/阴影 |
| card-quick-entry | 快捷入口（4 宫格） | 容器 | 首页 | 设计风格 §4 圆角/阴影 |
| card-recommend | 推荐内容卡片 | 容器 | 首页 | 设计风格 §4 圆角/阴影 |
| card-progress-overview | 学习进度概览 | 容器 | 学习页 | 设计风格 §4 圆角/阴影 |
| card-category | 知识分类卡片 | 容器 | 学习页 | 设计风格 §4 圆角/阴影 |
| card-practice-entry | 练习入口卡片 | 容器 | 练习页 | 设计风格 §4 圆角/阴影 |
| card-user-profile | 用户信息卡片 | 容器 | 我的 | 设计风格 §4 圆角/阴影 |
| grid-entry-core | 核心入口宫格 | 容器 | 我的 | 设计风格 §4 圆角/阴影 |
| list-entry-more | 更多入口列表 | 行 | 我的 | 设计风格 §4 圆角/阴影 |
| card-subject-three-zone | 科目三区档案卡 | 容器 | 分类详情/固定练习 | 设计风格 §4 圆角/阴影 |
| card-chapter | 章节卡片（手风琴） | 容器 | 科目详情 | 设计风格 §4 圆角/阴影 |
| list-item-lesson | 课程列表项 | 行 | 科目详情 | 设计风格 §4 圆角/阴影 |
| content-article | 课程正文内容 | 内容 | 课程内容页 | 设计风格 §3 字体系统 |
| bar-lesson-nav | 课程底部导航（上一节/收藏/下一节） | 导航 | 课程内容页 | 设计风格 §4 组件规范 |
| btn-feedback | 反馈按钮（理解了/有点难） | 按钮 | 课程内容页 | 设计风格 §4 按钮规范 |
| card-question | 题目卡片 | 容器 | 答题页 | 设计风格 §4 圆角/阴影 |
| list-option | 选项行 | 行 | 答题页 | 设计风格 §4 圆角/阴影 |
| btn-confirm | 确认按钮 | 按钮 | 答题页 | 设计风格 §4 按钮规范 |
| card-score | 成绩卡片 | 容器 | 答题结果页 | 设计风格 §4 圆角/阴影 |
| card-error-distribution | 错题分布卡片 | 容器 | 答题结果页 | 设计风格 §4 圆角/阴影 |
| btn-result | 结果按钮组 | 按钮 | 答题结果页 | 设计风格 §4 按钮规范 |
| stats-bar | 统计行 | 容器 | 错题本 | 设计风格 §4 圆角/阴影 |
| tab-filter | 筛选 Tab | 导航 | 错题本/成就 | 设计风格 §4 组件规范 |
| list-item-question | 错题列表项 | 行 | 错题本 | 设计风格 §4 圆角/阴影 |
| btn-bottom | 底部固定按钮 | 按钮 | 错题本/综合测验/邀请 | 设计风格 §4 按钮规范 |
| calendar-month | 月历组件 | 容器 | 复习日历 | 设计风格 §4 圆角/阴影 |
| list-item-review-task | 复习任务列表项 | 行 | 复习日历 | 设计风格 §4 圆角/阴影 |
| card-quiz-info | 测验信息卡片 | 容器 | 综合测验 | 设计风格 §4 圆角/阴影 |
| card-scoring-rules | 评分规则卡片 | 容器 | 综合测验 | 设计风格 §4 圆角/阴影 |
| card-exam-three-zone | 考试三区档案卡 | 容器 | 学科考试 | 设计风格 §4 圆角/阴影 |
| card-points-balance | 积分余额卡片 | 容器 | 积分明细 | 设计风格 §4 圆角/阴影 |
| list-item-points-record | 积分流水列表项 | 行 | 积分明细 | 设计风格 §4 圆角/阴影 |
| tab-ranking | 排行榜 Tab | 导航 | 排行榜 | 设计风格 §4 组件规范 |
| podium-top3 | 颁奖台 Top3 | 容器 | 排行榜 | 设计风格 §4 圆角/阴影 |
| list-item-ranking | 排行榜列表项 | 行 | 排行榜 | 设计风格 §4 圆角/阴影 |
| tab-category | 分类 Tab | 导航 | 成就 | 设计风格 §4 组件规范 |
| card-achievement | 成就卡片 | 容器 | 成就 | 设计风格 §4 圆角/阴影 |
| card-invite-progress | 邀请进度卡片 | 容器 | 邀请好友 | 设计风格 §4 圆角/阴影 |
| list-item-invite-record | 邀请记录列表项 | 行 | 邀请好友 | 设计风格 §4 圆角/阴影 |
| poster-invite | 邀请海报 | 容器 | 邀请好友 | 设计风格 §4 圆角/阴影 |
| card-stats-overview | 统计概览卡片 | 容器 | 学习统计 | 设计风格 §4 圆角/阴影 |
| card-subject-progress | 科目进度卡片 | 容器 | 学习统计 | 设计风格 §4 圆角/阴影 |
| card-favorite-three-zone | 收藏三区档案卡 | 容器 | 收藏列表 | 设计风格 §4 圆角/阴影 |
| empty-state | 空状态组件 | 容器 | 收藏列表 | 设计风格 §4 圆角/阴影 |
| avatar-editable | 可编辑头像 | 容器 | 编辑资料 | 设计风格 §4 圆角/阴影 |
| list-item-field | 资料字段行 | 行 | 编辑资料 | 设计风格 §4 圆角/阴影 |
| list-item-setting | 设置项行 | 行 | 设置 | 设计风格 §4 圆角/阴影 |
| btn-logout | 退出登录按钮 | 按钮 | 设置 | 设计风格 §4 按钮规范 |
| btn-primary | 主按钮（砖红） | 按钮 | 所有页面 | 设计风格 §4.5 按钮规范 |
| btn-secondary | 次按钮（描边） | 按钮 | 所有页面 | 设计风格 §4.5 按钮规范 |
| progress-bar | 进度条 | 容器 | 多页面 | 设计风格 §4 圆角规范 |
| lock-icon | 锁定图标 | 图标 | 分类详情/科目详情/成就 | 设计风格 §5 图标规范 |

---

## 表 3：背景资产清单表

| 资产ID | 资产名 | 所属组件 | 填充方式 | 尺寸(px) | 复用页面 | 优先级 |
|--------|--------|---------|---------|---------|---------|:---:|
| bg-l1-main | L1/L2/L4 页面通用背景（暖纸纹理） | 所有页面框架 | 背景图片 | 375×812 | 全部页面 | P0 |
| bg-card-paper | 卡片纸张纹理背景 | card-* 系列 | 背景图片 | 343×160 | 所有卡片页面 | P1 |
| deco-corner-tl | 左上角手绘装饰 | L1 页面装饰 | 背景图片 | 120×120 | 首页/学习/练习/我的 | P3 |
| deco-corner-br | 右下角手绘装饰 | L1 页面装饰 | 背景图片 | 100×100 | 首页/学习/练习/我的 | P3 |
| ill-empty | 空状态插画（空书架） | empty-state | 背景图片 | 200×200 | 收藏列表 | P4 |
| ill-invite | 邀请海报背景插画 | poster-invite | 背景图片 | 375×600 | 邀请好友 | P4 |
| icon-home | 首页 Tab 图标 | tab-bar-nav | Lucide→AI替换 | 24×24 | 所有 L1 | P2 |
| icon-book | 学习 Tab 图标 | tab-bar-nav | Lucide→AI替换 | 24×24 | 所有 L1 | P2 |
| icon-practice | 练习 Tab 图标 | tab-bar-nav | Lucide→AI替换 | 24×24 | 所有 L1 | P2 |
| icon-user | 我的 Tab 图标 | tab-bar-nav | Lucide→AI替换 | 24×24 | 所有 L1 | P2 |
| icon-trophy | 奖杯图标 | card-quick-entry/achievement | Lucide | 24×24 | 首页/成就 | P2 |
| icon-desk | 书桌图标 | card-quick-entry | Lucide | 24×24 | 首页 | P2 |
| icon-medal | 成就图标 | card-quick-entry | Lucide | 24×24 | 首页 | P2 |
| icon-gift | 邀请图标 | card-quick-entry | Lucide | 24×24 | 首页 | P2 |
| icon-star | 积分星星图标 | card-points-* | Lucide | 24×24 | 首页/积分明细 | P2 |
| icon-fire | 连续学习火焰图标 | card-user-profile | Lucide | 24×24 | 我的/学习统计 | P2 |
| icon-lock | 锁定图标 | card-subject/chapter/achievement | Lucide | 18×18 | 分类详情/科目详情/成就 | P2 |
| icon-check | 完成对勾图标 | list-item-lesson/question | Lucide | 18×18 | 科目详情/答题 | P2 |
| icon-chevron-right | 右箭头图标 | list-item-* | Lucide | 18×18 | 多页面 | P2 |
| icon-chevron-down | 下箭头图标（手风琴展开） | card-chapter | Lucide | 18×18 | 科目详情 | P2 |
| icon-calendar | 日历图标 | card-review-reminder/calendar | Lucide | 24×24 | 首页/复习日历 | P2 |
| icon-clock | 时钟图标 | list-item-lesson | Lucide | 18×18 | 科目详情 | P2 |
| icon-bookmark | 收藏图标 | bar-lesson-nav/card-favorite | Lucide | 24×24 | 课程内容/收藏 | P2 |
| icon-share | 分享图标 | poster-invite | Lucide | 24×24 | 邀请好友 | P2 |
| icon-settings | 设置图标 | list-entry-more | Lucide | 24×24 | 我的/设置 | P2 |
| icon-chart | 图表图标 | card-quick-entry/list-entry-more | Lucide | 24×24 | 首页/我的 | P2 |
| icon-dice | 随机练习图标 | card-practice-entry | Lucide | 32×32 | 练习页 | P2 |
| icon-clipboard | 错题本图标 | card-practice-entry | Lucide | 32×32 | 练习页 | P2 |
| icon-target | 学科考试图标 | card-practice-entry | Lucide | 32×32 | 练习页 | P2 |
| icon-book-stack | 固定练习图标 | card-practice-entry | Lucide | 32×32 | 练习页 | P2 |
| icon-bar-chart | 综合测验图标 | card-practice-entry | Lucide | 32×32 | 练习页 | P2 |

> **注**：TabBar 图标和功能图标先用 Lucide 矢量图标（P2 优先级），后续若需统一手绘风格，再 AI 生图替换。Lucide 图标不需要走"生图→去背景"流程。

---

## 表 4：配色资产清单表

| 资产ID | 用途 | 色值 | 来源 | 复用对象 |
|--------|------|------|------|---------|
| color-bg-page | 页面背景色 | `#FDFBF7` | 设计风格 §二.主色板 | 所有页面纯色背景 |
| color-bg-card | 卡片底色 | `#FFFFFF` | 设计风格 §二.主色板 | 所有白色卡片 |
| color-bg-highlight | 高亮背景色 | `#FFF9C4` | 设计风格 §二.强调色板 | 积分胶囊、便签底 |
| color-text-primary | 主文字色 | `#2D2D2D` | 设计风格 §二.主色板 | 标题/正文/描边 |
| color-text-secondary | 次要文字色 | `#5D4037` | 设计风格 §二.主色板 | 辅助说明 |
| color-text-muted | 弱化文字色 | `#8D6E63` | 设计风格 §二.主色板 | 标签/状态/时间 |
| color-accent-primary | 砖红强调色 | `#B5443A` | 设计风格 §二.强调色板 | 主按钮/进度填充/重要标记 |
| color-accent-challenge | 芥末黄强调色 | `#E6B566` | 设计风格 §二.强调色板 | 每日挑战/进行中 |
| color-accent-done | 鼠尾草绿强调色 | `#9BB89C` | 设计风格 §二.强调色板 | 已完成/签到 |
| color-accent-aux | 柔和蓝强调色 | `#A8C4D8` | 设计风格 §二.强调色板 | 看广告/辅助装饰 |
| color-border | 描边色 | `#2D2D2D` | 设计风格 §二.主色板 | 卡片描边/按钮描边 |
| color-shadow | 阴影色 | `#2D2D2D` | 设计风格 §二.主色板 | 硬偏移阴影 |
| color-progress-bg | 进度条底色 | `#F0E6D8` | 设计风格 §二.中性色板 | 进度条空轨道 |
| color-divider | 分割线色 | `#E8E4DC` | 设计风格 §二.中性色板 | 次级分割线 |
| color-nav-bg | 导航栏背景 | `#FDFBF7` | 同 color-bg-page | 顶部导航/TabBar |
| color-btn-primary-bg | 主按钮底色 | `#B5443A` | 同 color-accent-primary | 主按钮 |
| color-btn-primary-text | 主按钮文字色 | `#FFFFFF` | 设计风格 §二.主色板 | 主按钮文字 |
| color-btn-secondary-bg | 次按钮底色 | `#FFFFFF` | 同 color-bg-card | 次按钮 |
| color-btn-secondary-text | 次按钮文字色 | `#B5443A` | 同 color-accent-primary | 次按钮文字 |
| color-tab-active | Tab 激活色 | `#B5443A` | 同 color-accent-primary | TabBar 激活态 |
| color-tab-inactive | Tab 未激活色 | `#8D6E63` | 同 color-text-muted | TabBar 未激活态 |
| color-error | 错误色 | `#B5443A` | 同 color-accent-primary | 答错/逾期标记 |
| color-success | 成功色 | `#9BB89C` | 同 color-accent-done | 答对/完成标记 |
| color-points-positive | 积分增加色 | `#9BB89C` | 同 color-accent-done | +N 积分 |
| color-points-negative | 积分消耗色 | `#B5443A` | 同 color-accent-primary | -N 积分 |

---

## 表 5：资产生成优先级排序表

| 优先级 | 资产类别 | 资产列表 | 生成方式 | 说明 |
|:---:|---------|---------|---------|------|
| **P0** | 全局页面背景 | `bg-l1-main` | AI 生图 | 影响所有页面，必须最先定稿。暖纸纹理，手绘素描风 |
| **P1** | 通用容器背景 | `bg-card-paper` | AI 生图 | 跨页面复用卡片背景，定稿后所有卡片共用 |
| **P1** | 通用组件配色 | `color-*` 全部（24 项） | 纯色赋值 | 全局色值，最先确定 |
| **P2** | 功能图标（Lucide） | icon-home/book/practice/user/trophy/desk/medal/gift/star/fire/lock/check/chevron-*/calendar/clock/bookmark/share/settings/chart/dice/clipboard/target/book-stack/bar-chart | Lucide 矢量图标 | 统一批次插入，保证风格一致。后续可选 AI 替换为手绘线稿 |
| **P3** | 页面专属装饰 | `deco-corner-tl` / `deco-corner-br` | AI 生图 | L1 页面角落点缀，手绘装饰元素 |
| **P4** | 场景插画 | `ill-empty` / `ill-invite` | AI 生图→去背景 | 空状态/邀请海报，最后生成 |

---

## 生图提示词模板

### 设计系统变量（从设计风格文档提取）

| 变量 | 值 |
|------|-----|
| `{STYLE_DESCRIPTION}` | `hand-drawn sketch style with pencil texture, warm and cozy, minimalist hand-drawn journal aesthetic` |
| `{COLOR_SCHEME}` | `warm paper tones, warm beige #FDFBF7 background, pencil black #2D2D2D lines, brick red #B5443A accents, low saturation, cozy and focused` |
| `{ICON_STYLE}` | `hand-drawn sketch line icon style, pencil texture, warm and minimalist` |
| `{ILLUSTRATION_STYLE}` | `hand-drawn sketch illustration style, pencil texture, warm and cozy` |
| `{ILLUSTRATION_COLORS}` | `warm paper tones with pencil black #2D2D2D lines and brick red #B5443A accents, low saturation` |
| `{PRIMARY_COLOR}` | `#B5443A` |

### 模板 A：背景图片

**bg-l1-main（375×812 暖纸纹理背景）**：
```
hand-drawn sketch style with pencil texture, warm and cozy, minimalist hand-drawn journal aesthetic, warm paper tones, warm beige #FDFBF7 background, pencil black #2D2D2D lines, brick red #B5443A accents, low saturation, cozy and focused, aspect ratio 375:812, resolution 375x812 pixels, decorative elements filling all four borders and edges of the entire canvas, center area left empty for content placement, decorative elements sparse and light, visually clean and simple, NOT busy, solid #FFFFFF pure white background filling entire canvas, NO drop shadow, NO rounded frame, NO border, NO 3D effects, clean crisp edges for background removal
```

**bg-card-paper（343×160 卡片纸张纹理）**：
```
hand-drawn sketch style with pencil texture, warm and cozy, minimalist hand-drawn journal aesthetic, warm paper tones, warm beige #FDFBF7 background, pencil black #2D2D2D lines, brick red #B5443A accents, low saturation, cozy and focused, aspect ratio 343:160, resolution 343x160 pixels, decorative elements filling all four borders and edges of the entire canvas, center area left empty for content placement, decorative elements sparse and light, visually clean and simple, NOT busy, solid #FFFFFF pure white background filling entire canvas, NO drop shadow, NO rounded frame, NO border, NO 3D effects, clean crisp edges for background removal
```

### 模板 B：功能图标（后续 AI 替换用，当前用 Lucide）

```
a single flat icon of {ICON_DESCRIPTION}, hand-drawn sketch line icon style, pencil texture, warm and minimalist, single solid #B5443A brick red color, aspect ratio 1:1, resolution 24x24 pixels, square canvas, no background container, no border box, solid #FFFFFF pure white background filling entire canvas, centered with minimal padding, NO shadow, NO drop shadow, NO glow, NO gradient, clean crisp edges for background removal
```

### 模板 C：场景插画

**deco-corner-tl（120×120 左上角手绘装饰）**：
```
a flat illustration of a small hand-drawn corner decoration with stars and squiggly lines, hand-drawn sketch illustration style, pencil texture, warm and cozy, warm paper tones with pencil black #2D2D2D lines and brick red #B5443A accents, low saturation, aspect ratio 1:1, resolution 120x120 pixels, solid #FFFFFF pure white background filling entire canvas, centered, NO drop shadow, NO rounded frame, NO border, NO 3D effects, clean crisp edges for background removal
```

**ill-empty（200×200 空状态插画）**：
```
a flat illustration of an empty bookshelf with a curious person looking at it, hand-drawn sketch illustration style, pencil texture, warm and cozy, warm paper tones with pencil black #2D2D2D lines and brick red #B5443A accents, low saturation, aspect ratio 1:1, resolution 200x200 pixels, solid #FFFFFF pure white background filling entire canvas, centered, NO drop shadow, NO rounded frame, NO border, NO 3D effects, clean crisp edges for background removal
```

**ill-invite（375×600 邀请海报背景）**：
```
a flat illustration of a warm invitation scene with books, pencils and learning tools arranged artistically, hand-drawn sketch illustration style, pencil texture, warm and cozy, warm paper tones with pencil black #2D2D2D lines and brick red #B5443A accents, low saturation, aspect ratio 5:8, resolution 375x600 pixels, solid #FFFFFF pure white background filling entire canvas, centered, NO drop shadow, NO rounded frame, NO border, NO 3D effects, clean crisp edges for background removal
```

---

## 与第 7 步正式设计的衔接

| 阶段 | 规则 |
|------|------|
| 7.2 设计系统页 | 色板直接引用表 4 配色资产清单，不另行定义 |
| 7.3 素材页 | 按表 5 优先级排序，P0→P4 逐一生成。每个资产一个占位符，提示词从模板 A/B/C 填充 |
| 7.4 页面设计 | 背景引用已生成的 `bg-l1-main`，**禁止**重新生成背景 |
| 7.4 组件实例 | 复用组件从表 2 组件清单直接 `Copy` 实例化 |
| 7.4 图标使用 | 当前阶段统一用 Lucide 矢量图标，后续如需手绘风格再 AI 生图替换 |
| 7.4 卡片样式 | 白底 `#FFFFFF` + 描边 `#2D2D2D` 2px + 不对称圆角 `[15,25,20,10]` + 硬偏移阴影 4px |

---

## 强制检查点

| # | 检查点 | 状态 |
|---|--------|:---:|
| 1 | 交互稿已提供 | ✅ docs/交互设计规范.md |
| 2 | 页面穷举（22 个页面） | ✅ 表 1 已穷举 |
| 3 | 语义化命名 | ✅ 全部小写连字符 |
| 4 | 填充方式决策 | ✅ 手绘风大面积背景用背景图片，卡片用纯色+描边 |
| 5 | 资产合并去重 | ✅ 同层级页面共用 bg-l1-main，同类卡片共用 bg-card-paper |
| 6 | 尺寸精确 | ✅ 每个资产标注精确 px |
| 7 | 提示词分可变/固定 | ✅ 模板 A/B/C 已分离 |
| 8 | 优先级排序 | ✅ P0→P4 排列 |
| 9 | 图标统一批次 | ✅ P2 全部 Lucide 图标同一批次 |
| 10 | 输出完整 | ✅ 5 张表 + 决策规则 + 提示词模板 |

---

> **修订记录**
>
> | 版本 | 日期 | 修订内容 |
> |------|------|----------|
> | V2.0 | 2026-06-22 | 初始版本，基于暖纸素描手绘风设计风格文档 + 交互设计规范生成 |
