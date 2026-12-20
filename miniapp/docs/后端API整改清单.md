# 知晓记小程序 — 后端 API 整改清单

> **创建日期**：2026-06-24
> **最后更新**：2026-06-24（SDK 升级至 v0.15.6）
> **来源**：前端逐页对照 SDK README（@zhixiaoji/api-sdk-wechat）地毯式检查
> **原则**：以小程序 UI 实际需要的元素为准，SDK/后端不满足的记录于此，需后端整改

---

## ✅ 已解决（SDK v0.15.3）

### 1. ContinueLearning 接口字段缺失 — 已解决

**接口**：`GET /learning/continue`（`learning.getContinueLearning()`）

SDK v0.15.3 已补充 `lastChapterOrder`/`totalLessonsCount`/`estimatedMinutes` 三个字段，前端已适配。

### 2. ChallengeStatus 接口字段缺失 — 已解决

**接口**：`GET /challenge/status`（`challenge.getStatus()`）

SDK v0.15.3 已补充 `rewardPoints` 字段，前端已适配。

### 3. DailyTask 汇总字段缺失 — 已解决

**接口**：`GET /points/daily-tasks`（`points.getDailyTasks()`）

SDK v0.15.3 返回结构改为 `DailyTaskSummary { tasks, maxDailyPoints, earnedPoints }`，`type` 已为枚举，`maxCount`/`doneCount` 已为必填。前端已适配。

---

## 六、HOME 页面 API 聚合 — ✅ 已解决（SDK v0.15.5）

**接口**：`GET /home`（`home.getDashboard()`）

SDK v0.15.5 新增 `sdk.home` 模块，`getDashboard()` 返回 `HomeDashboard`，前端已接入，替代了 `levels/my` + `review/pending-count` + `points/daily-tasks` + `challenge/status` + `ad/daily-count` 5 个请求。

**HOME 请求对比**：

| | 修复前 | 修复后 |
|------|:---:|:---:|
| API 请求数 | 9 | 4（-56%） |
| `GET /home` | — | ✅ 新增聚合 |
| `GET /auth/me` | ✅ | ✅ 全局复用 |
| `GET /learning/continue` | ✅ | ✅ 保留独立 |
| `GET /knowledge/recommendations` | ✅ | ✅ 保留独立 |
| `GET /levels/my` | ✅ | ❌ 合并进 /home |
| `GET /review/pending-count` | ✅ | ❌ 合并进 /home |
| `GET /points/daily-tasks` | ✅ | ❌ 合并进 /home |
| `GET /challenge/status` | ✅ | ❌ 合并进 /home |
| `GET /ad/daily-count` | ✅ | ❌ 合并进 /home |
| `GET /knowledge/stats` | ✅ | ❌ 裁减（UI 不渲染） |
| `GET /knowledge/progress` | ✅ | ❌ 裁减（UI 不渲染） |
| `GET /learning/stats` | ✅ | ❌ 裁减（streakDays 已含在 /home） |

---

## 待续（后续页面检查补充）

> 以下页面尚在检查中，缺口将逐步补充：
> - ~~profile（我的页）~~ ✅ 无缺口
> - ~~learn（学习页）~~ ⬇️ 见上
> - ~~category-detail（分类详情）~~ ⬇️ 见下
> - subject-detail（科目详情）
> - wrong-questions（错题本）
> - knowledge-card（知识卡片）
> - rank（排行榜）
> - edit-profile（编辑资料）
> - user-setup（偏好设置）

---

## 七、Subject 接口缺少 unlockPoints 字段 — ✅ 已解决（SDK v0.15.6）

**接口**：`GET /knowledge/subjects`（`knowledge.listSubjects()`）

SDK v0.15.6 `Subject` 已包含 `unlockPoints`（继承自 `ChapterSummary` 中定义的），前端已适配。

---

## 八、quizAccuracy 取值范围待确认 — ✅ 已解决（SDK v0.15.6）

**接口**：`GET /knowledge/learn-stats`（`knowledge.getLearnStats()`）、`GET /learning/stats`（`learning.getStats()`）

SDK v0.15.6 类型注释已标注为 `0-100 整数`，前端已移除兼容代码。

---

## 四、Category 接口缺少 color 字段 — ✅ 已解决（SDK v0.15.6）

**接口**：`GET /knowledge/categories-with-progress`（`knowledge.listCategoriesWithProgress()`）

SDK v0.15.6 已补充 `color`/`started`/`progress`/`total`/`percent`/`iconType` 字段，前端已适配。

---

*本清单由前端团队维护，请后端团队评估后反馈排期。*

