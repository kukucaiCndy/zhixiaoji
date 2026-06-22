---
name: "pencil-design-zhixiaoji"
description: "知晓记项目 Pencil 设计总入口 — 设计系统、SOP、AI 生图配方。后续所有设计工作必须加载此 Skill。"
---

# 知晓记 — 项目视觉设计 Skill

> **设计文件**：`doc/UXDesign/demo.pen`（样稿） / `doc/UXDesign/design.pen`（正式稿）
> **交互设计**：`docs/交互设计规范.md`
> **创建日期**：2026-06-22
> **状态**：风格已确认，首页样稿已完成，进入正式设计阶段

---

## Skill 体系入口

本 Skill 是知晓记项目 **所有设计工作的总入口**，调用本 Skill 时必须同步加载以下子 Skill 的关键信息：

### 子 Skill 清单

| 子 Skill | 说明 | 何时使用 |
|----------|------|----------|
| [pencil-design](../pencil-design/SKILL.md) | MCP 设计总 SOP（8 步法全流程） | 首次设计或需要完整流程指引时参考 |
| [pencil-mcp-api](../pencil-mcp-api/SKILL.md) | MCP 工具 API、设计模式、图标规范、颜色变量、常见陷阱 | 每次 MCP 操作前参考 API 用法 |
| [pencil-to-miniprogram](../pencil-to-miniprogram/SKILL.md) | 设计稿转微信小程序代码 | 设计定稿后生成代码 |
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 设计灵感引擎 | 需要新风格探索时拉取；**本项目风格已定，无需再次拉取** |

### 关键入口判定

- AI 收到设计任务 → **首先加载本 Skill**（`pencil-design-zhixiaoji`）
- 本 Skill 中已有的规范（风格、配色、步骤）→ **直接使用，不再拉取 ui-ux-pro-max**
- 需要 API 参考 → 加载 `pencil-mcp-api`
- 设计稿需要转码 → 加载 `pencil-to-miniprogram`

---

## 已确认的设计决策（不可更改）

以下决策是经用户确认的最终选择，后续所有设计必须遵守，**不可擅自变更**：

| 决策项 | 结论 | 确认轮次 |
|--------|------|:--:|
| 风格方向 | 暖色手帐手绘风格 | 第 4 步 |
| 配色体系 | Warm Brown + Cream White + 5 色胶带 | 第 4 步 |
| 核心视觉元素 | 纸胶带 + 不对称圆角 + 纸纹理 + 手绘装饰 | 第 4 步 |
| 禁止使用 emoji | 所有图标用 Lucide 或 AI 生图替代 | 强制规则 |
| 禁止纯黑 | 文字统一用 `#5D4037` 暖棕 | 设计系统 |

---

## 设计系统

### 色彩系统

| 色板 | 色值 | 用途 |
|------|------|------|
| **页面背景** | `#FFF8EC` | 暖奶油手帐纸底色 |
| **卡片底色** | `#FFFAF2` | 米白贴纸/卡片底色 |
| **分隔底色** | `#FDF3E4` | 章节间隔区 |
| **主文字色** | `#5D4037` | 咖啡色墨水，替代纯黑 |
| **次要文字** | `#8D6E63` | 辅助说明文字 |
| **🔶 珊瑚橙** | `#E8826B` | 主按钮、重要标记、珊瑚胶带 |
| **🟡 芥末黄** | `#E6B566` | 进度条、完成状态、芥末胶带 |
| **🟢 鼠尾草绿** | `#9BB89C` | 已完成、平和状态、鼠尾草胶带 |
| **🩷 灰粉** | `#E0A4B4` | 点缀装饰、粉色胶带 |
| **🔵 柔和蓝** | `#A8C4D8` | 辅助装饰、蓝色胶带 |
| **进度底色** | `#F0E6D8` | 进度条空轨道 |
| **复习便签** | `#FFF3D6` | 复习提醒条底色 |

### 圆角规范

- 卡片主体：不对称圆角 `[6,14,8,14]` / `[2,10,6,10]`
- 按钮：半边大圆角 `[16,4,16,4]`
- 纸胶带条：`1px`
- 头像：`17px` 全圆角（34x34 圆形）

### 间距规范

- 卡片内边距：12-16px
- 卡片间距：8-12px
- 章节间隔：8-12px 暖色分隔条 `#FDF3E4`

### 字体

- 中文字体：系统默认（微信小程序兼容）
- 英文字体：Inter（Pencil 默认）
- 字号：标题 17px/Bold 700，正文 13-14px/SemiBold 600，辅助 10-12px/Regular

### 纸胶带组件模式（核心视觉元素）

```
┌──────────────────────────────────┐
│ ████████████████████  (胶带条 7-18px 高, opacity 0.4-0.55)  │
│                                  │
│   卡片内容区域                      │
│   (不对称圆角 + 米白底色 #FFFAF2)   │
│                                  │
└──────────────────────────────────┘
```

- 每种胶带有唯一 AI 生成图案（11 种图案配方见下方）
- 胶带色对应功能区域颜色

---

## 操作 SOP

### 准备阶段

**1.1 检查 Pencil MCP 连接**
```js
get_editor_state({ include_schema: true })
```
成功 → 继续。失败 → 告知用户启动 Pencil 桌面应用。

**1.2 确认设计文件**
- 样稿/探索阶段：`doc/UXDesign/demo.pen`
- 正式设计阶段：`doc/UXDesign/design.pen`，需用户先在 Pencil 中打开

### 设计阶段

**2.1 创建手机框架**
```js
pos = FindEmptySpace({width: 375, height: 812, padding: 60})
phone = Insert(document, {
  type: "frame", name: "PageName",
  x: pos.x, y: pos.y, width: 375, height: 812,
  fill: "#FFF8EC", clip: true, layout: "vertical"
})
```

**2.2 构建页面内容**
- 从 [交互设计规范.md](file:///f:/work/software/zhixiaoji/miniapp/docs/交互设计规范.md) 读取当前页面的结构
- 使用 `Insert` 按布局层级创建节点
- 每个卡片必须使用纸胶带头部组件模式
- 色调严格使用本文档的色彩系统

**2.3 注入 AI 手工肌理**
- 为所有胶带 `rectangle` 节点调用 `Generate` 替换为真实图案
- 添加纸纹理背景（375×812，absolute 定位，opacity 0.15）
- 添加角落手绘装饰（120×120，absolute 定位）

**2.4 验证**
- 每步用 `snapshot_layout({ maxDepth: 0 })` 检查重叠
- 每页完成后用 `get_screenshot` 截图给用户确认

---

## 首页生成步骤（完整复盘）

以下记录了本次首页从零到完成的全部流程，后续 L1/L2 页面严格参照此流程。

### Step 1：手机框架
```js
pos = FindEmptySpace({width: 375, height: 812, padding: 60})
phone = Insert(document, {
  type: "frame", name: "WarmBujo",
  x: pos.x, y: pos.y, width: 375, height: 812,
  fill: "#FFF8EC", clip: true, layout: "vertical"
})
```

### Step 2：顶部装饰 + 导航栏
- 顶部纸胶带条（3px 高，珊瑚橙 `#E8826B`，opacity 0.6）
- 导航栏 52px 高，横向布局
- 头像：34×34 圆形，芥末黄底色
- 昵称 + 等级 14px SemiBold
- 手帐日签 10px 辅助文字

### Step 3：续学卡片（纸胶带组件）

纸胶带头部：
```js
washiTop = Insert(card, {type: "frame", layout: "horizontal", height: 18})
Insert(washiTop, {type: "rectangle", name: "Tape1", width: 85, height: 18, cornerRadius: 1, fill: "#E8826B", opacity: 0.5})
Insert(washiTop, {type: "rectangle", name: "Tape2", width: 60, height: 18, cornerRadius: 1, fill: "#A8C4D8", opacity: 0.45})
Insert(washiTop, {type: "rectangle", name: "Tape3", width: 55, height: 18, cornerRadius: 1, fill: "#E6B566", opacity: 0.5})
```

卡片主体：
```js
cardBody = Insert(card, {
  type: "frame", name: "CardBody",
  fill: "#FFFAF2", cornerRadius: [6,14,8,14],
  layout: "vertical", padding: [12,14,16,14], gap: 8
})
```
内容：标签（10px 珊瑚橙）→ 标题（17px Bold 暖棕）→ 进度描述（12px 次要）→ 进度条（芥末黄填充）→ 按钮（`[16,4,16,4]` 圆角，珊瑚橙底白字）

### Step 4：积分任务卡片

每个任务卡片结构：
```
CT (frame, layout:"vertical")
├── tape (rectangle, 胶带条, 8px 高, opacity 0.5)
└── body (frame, 米白底, 不对称圆角, alignItems:"center")
    ├── 标签文字 (10px)
    └── 数值文字 (15px Bold, 功能色)
```

三种状态色对应：
- 签到打卡（已完成 ✓）→ 鼠尾草绿 `#9BB89C`
- 每日挑战（待完成）→ 珊瑚橙 `#E8826B`
- 看广告（激励）→ 灰粉 `#E0A4B4`

### Step 5：复习提醒条

便签纸样式：
```js
revCard = Insert(phone, {
  type: "frame", name: "ReviewCard",
  fill: "#FFF3D6", cornerRadius: [2,12,2,12],
  layout: "horizontal", alignItems: "center",
  height: 42, padding: [0,16,0,12]
})
Insert(revCard, {type: "text", content: "●", fill: "#E6B566", fontSize: 10})
Insert(revCard, {type: "text", content: "  今日待复习 N 个章节", fontSize: 13, fontWeight: "600", fill: "#8D6E63"})
Insert(revCard, {type: "icon", library: "lucide", icon: "chevron-right", width: 18, height: 18, fill: "#E6B566"})
```

### Step 6：快捷入口

四格横排，每格：胶带头部（7px）+ 正文区（居中布局，图标+文字），各用不同颜色胶带。

### Step 7：推荐卡片

两张大卡，结构同纸胶带组件：胶带头部（10px）+ 卡片主体（横向布局，占位图 50×50 + 文字信息）。

### Step 8：AI 生图注入手工肌理

#### 8.1 纸纹理背景
```js
paperTex = Insert(phone, {type: "frame", name: "PaperTexture", width: 375, height: 812, layoutPosition: "absolute", x: 0, y: 0})
Generate("paperTexId", "ai",
  "a subtle warm cream paper texture with natural grain and fiber, handmade journal paper appearance, soft vintage paper look, warm cream tones with very subtle natural variation, aspect ratio 375:812, resolution 375x812 pixels, very delicate barely visible texture covering entire canvas, solid #FFFFFF pure white background filling entire canvas, NO drop shadow, NO rounded frame, NO border, NO text, NO lines, clean crisp edges for background removal"
)
Update("paperTexId", {opacity: 0.15})
```

#### 8.2 手绘角落装饰
```js
cornerTL = Insert(phone, {type: "frame", name: "CornerTL", width: 120, height: 120, layoutPosition: "absolute", x: 0, y: 0, opacity: 0.25})
Generate("cornerTLId", "ai",
  "a small hand-drawn corner flourish ornament starting from top-left corner, delicate warm brown ink line art doodle style, simple elegant botanical vine curl, single solid #8D6E63 warm brown color, aspect ratio 1:1, resolution 120x120 pixels, square canvas, simple subtle decorative corner swoosh, no background container, solid #FFFFFF pure white background filling entire canvas, NO shadow, NO drop shadow, NO glow, NO gradient, clean crisp edges for background removal"
)
```

#### 8.3 和纸胶带 AI 图案（11 种配方）

| # | 胶带色 | 图案 | 分辨率 | 提示词关键词 |
|---|--------|------|--------|-------------|
| 1 | 珊瑚橙 | 小花 | 170×36 | `small flower pattern` |
| 2 | 芥末黄 | 竖条纹 | 110×36 | `stripe pattern, vertical thin stripes` |
| 3 | 柔和蓝 | 波浪 | 120×36 | `wave pattern, gentle wave` |
| 4 | 鼠尾草绿 | 叶子 | 208×16 | `leaf pattern, tiny simple leaves` |
| 5 | 珊瑚橙 | 锯齿 | 208×16 | `chevron zigzag pattern` |
| 6 | 鼠尾草绿 | 圆点 | 340×10 | `polka dot pattern, tiny dots` |
| 7 | 灰粉 | 爱心 | 208×16 | `heart pattern, tiny hearts` |
| 8 | 珊瑚橙 | 网格 | 154×14 | `crosshatch grid pattern` |
| 9 | 芥末黄 | 三角 | 154×14 | `geometric triangle pattern` |
| 10 | 灰粉 | 星星 | 154×14 | `star pattern, tiny stars` |
| 11 | 珊瑚橙 | 虚线 | 340×10 | `dash line pattern` |

> **胶带 Generate 模板**：
> ```
> a horizontal strip of decorative Japanese washi masking tape, hand-drawn journal style with subtle {图案} pattern, {色彩描述} tones, aspect ratio {W}:{H}, resolution {W}x{H} pixels, delicate repeated {图案}, handmade paper tape look, solid #FFFFFF pure white background filling entire canvas, NO drop shadow, NO rounded frame, NO border, clean crisp edges for background removal
> ```

---

## AI 生图通用模板

### 背景/装饰类
```
{描述}, {风格}, {色彩}, aspect ratio {W}:{H}, resolution {W}x{H} pixels, solid #FFFFFF pure white background filling entire canvas, NO shadow, NO drop shadow, NO glow, NO gradient, clean crisp edges for background removal
```

### 图标类
```
a single flat icon of {描述}, {风格}, single solid {色彩} color, aspect ratio 1:1, resolution 64x64 pixels, square canvas, no background container, no border box, solid #FFFFFF pure white background filling entire canvas, centered with minimal padding, NO shadow, NO drop shadow, NO glow, NO gradient, clean crisp edges for background removal
```

---

## 页面清单与进度

| 层级 | 页面 | 状态 |
|------|------|:--:|
| L1 | 首页（学习仪表盘） | ✅ 样稿完成 |
| L1 | 学习页（知识内容） | ⬜ 待设计 |
| L1 | 练习页（检测与复习） | ⬜ 待设计 |
| L1 | 我的（个人空间） | ⬜ 待设计 |
| L2 | 分类详情（科目列表） | ⬜ 待设计 |

---

## 硬性约束

1. **禁止 emoji** — 所有视觉元素用 Lucide 图标或 AI 生图
2. **禁止纯黑 `#000`** — 所有文字用 `#5D4037` 暖棕
3. **纸胶带是强制组件** — 每个功能卡片顶部必须有胶带装饰
4. **不对称圆角** — 每张卡片四角圆角必须不同
5. **AI 生图必须白底** — 统一 `#FFFFFF`，硬性约束不可删减
6. **每步截图验证** — `snapshot_layout` + `get_screenshot`
7. **渐进交付** — 每完成一页截图给用户确认
8. **不得修改子 Skill** — `pencil-design`、`pencil-mcp-api`、`pencil-to-miniprogram` 为通用基础设施
9. **公共元素必须复用** — 纸纹理背景、角落装饰等所有页面相同的元素，必须创建 `reusable` 组件并通过 `ref` 实例引用，不可在每个页面重复创建
10. **纸纹理必须是背景** — 纸纹理应设为页面 frame 的 `fill`（image fill），不可创建独立 overlay 层
11. **AI 生图分辨率必须匹配目标容器** — 严格按 `pencil-mcp-api` §1.2 规范计算分辨率，不可写死固定值。例如 375×8 的胶带必须 `resolution 375x8 pixels, aspect ratio 375:8`
12. **图片 fill 模式** — `mode: "fill"` 是正确的（AI 生图分辨率与容器匹配时自然填满），问题在于分辨率不匹配，而非 mode 选择
