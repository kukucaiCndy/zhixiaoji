# 知晓记 — UX 设计风格规范

> **版本**：V2.0（完全重做版）
> **日期**：2026-06-22
> **配合文档**：交互设计规范.md / PRD.md
> **设计文件**：docs/UXDesign/demo.pen（样稿）/ docs/UXDesign/design.pen（正式稿）
> **风格来源**：UI UX Pro Max — Sketch Hand-Drawn (Mobile) + 暖纸素描定制

---

## 一、设计风格

- **风格类型**：暖纸素描手绘风（Warm Paper Sketch Hand-Drawn）
- **核心关键词**：暖纸、铅笔素描、不对称圆角、硬偏移阴影、手写体、轻拼贴
- **设计理念**：让编程学习像在纸质手帐上做笔记一样自然、专注、有温度
- **灵感参考**：UI UX Pro Max — Sketch Hand-Drawn Mobile + Warm Paper Texture

### 与 V1.0 的差异

| 维度 | V1.0 暖色手帐 | V2.0 暖纸素描 |
|------|--------------|--------------|
| 主色 | 珊瑚橙 `#E8826B` | 砖红 `#B5443A` |
| 背景 | 暖奶油 `#FFF8EC` | 暖纸 `#FDFBF7` |
| 字体 | 系统默认 | Kalam + Patrick Hand |
| 圆角 | 不对称 `[6,14,8,14]` | 不对称 `[15,25,20,10]` |
| 阴影 | 柔和阴影 | 硬偏移阴影 4px,4px |
| 文字色 | 暖棕 `#5D4037` | 铅笔黑 `#2D2D2D` |
| 装饰 | 纸胶带 11 种 | 手绘虚线 + 硬偏移阴影 |

---

## 二、色彩系统

### 2.1 主色板

| 角色 | 色值 | 用途 |
|------|------|------|
| **页面背景** | `#FDFBF7` | 暖纸底色，全页面背景 |
| **卡片底色** | `#FFFFFF` | 白色贴纸/卡片底 |
| **主文字色** | `#2D2D2D` | 铅笔黑，替代纯黑，所有正文与标题 |
| **次要文字** | `#5D4037` | 咖啡棕，辅助说明 |
| **弱化文字** | `#8D6E63` | 浅咖，标签/状态 |
| **边框/描边** | `#2D2D2D` | 铅笔黑，2px 描边 |
| **阴影色** | `#2D2D2D` | 硬偏移阴影专用 |

### 2.2 强调色板（任务/状态色）

| 角色 | 色值 | 用途 |
|------|------|------|
| **砖红（Primary Accent）** | `#B5443A` | 主按钮、重要标记、进度填充 |
| **芥末黄（Challenge）** | `#E6B566` | 每日挑战、进行中状态 |
| **鼠尾草绿（Done）** | `#9BB89C` | 已完成、签到打卡 |
| **柔和蓝（Aux）** | `#A8C4D8` | 看广告、辅助装饰 |
| **便签黄（Highlight）** | `#FFF9C4` | 积分胶囊底色、高亮背景 |

### 2.3 中性色板

| 角色 | 色值 | 用途 |
|------|------|------|
| **进度底色** | `#F0E6D8` | 进度条空轨道 |
| **分隔底色** | `#FDF3E4` | 章节间隔区（如需） |
| **浅边框** | `#E8E4DC` | 次级卡片细边框 |
| **暖灰** | `#A89878` | 装饰文字、底部说明 |

### 2.4 配色规则

- **无纯黑**：全界面禁用 `#000000`，统一用 `#2D2D2D` 铅笔黑
- **饱和度中等**：避免荧光色，所有颜色控制在中等饱和度
- **强调色分工**：每个功能区域固定一种强调色，不混用
- **对比度**：主文字 `#2D2D2D` on `#FDFBF7` 对比度 ≥ 12:1（WCAG AAA）

---

## 三、字体系统

### 3.1 字体选择

| 用途 | 字体 | 字重 | 说明 |
|------|------|:---:|------|
| **标题** | Kalam | Bold 700 | 手写体标题，felt-tip 感 |
| **正文** | Patrick Hand | Regular 400 | 手写体正文，清晰可读 |
| **数字/英文** | Kalam | Bold 700 | 与标题一致，保持手绘感 |

### 3.2 字号层级

| 层级 | 字号 | 字重 | 用途 |
|------|:---:|:---:|------|
| H1 | 17px | Bold 700 | 页面主标题、卡片标题 |
| H2 | 15px | Bold 700 | 区域标题 |
| H3 | 13px | Bold 700 | 小标题、按钮文字 |
| Body | 13px | Regular 400 | 正文 |
| Caption | 11px | Regular 400 | 辅助说明、标签 |
| Micro | 10px | Regular 400 | 底部说明、微标签 |
| Display | 36px | Bold 700 | 大号数字（积分、等级） |

### 3.3 字体加载

```css
@import url('https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Patrick+Hand&display=swap');
```

> **小程序适配**：微信小程序无法直接加载 Google Fonts，需将字体文件下载后通过 `wx.loadFontFace` 加载，或退化为系统字体（PingFang SC / Source Han Sans）。

---

## 四、组件规范

### 4.1 圆角规范（不对称手绘感）

| 组件 | 圆角值 | 说明 |
|------|--------|------|
| 主卡片 | `[15,25,20,10]` | 左上15 / 右上25 / 右下20 / 左下10 |
| 任务卡片 | `[10,15,12,8]` | 较小卡片，保持手绘不规则感 |
| 主按钮 | `[16,4,16,4]` | 左右大圆角，上下小圆角 |
| 积分胶囊 | `[8,4,8,4]` | 小型胶囊 |
| 进度条 | `4` | 统一 4px 圆角 |
| 头像 | 全圆角 | `cornerRadius: 50%` |
| 分割线 | `0` | 无圆角 |

### 4.2 阴影规范（硬偏移阴影）

> **核心特征**：不用模糊阴影，用实色矩形偏移模拟手绘阴影

| 组件 | 偏移量 | 阴影色 | 实现方式 |
|------|:---:|------|------|
| 主卡片 | `+4, +4` | `#2D2D2D` | 卡片下方放置同尺寸矩形，偏移 4px |
| 任务卡片 | `+3, +3` | `#2D2D2D` | 同上，偏移 3px |
| 按钮 | 无 | — | 按钮无阴影，靠描边 |
| 弹窗 | `+6, +6` | `#2D2D2D` | 偏移 6px |

**实现示例**：
```js
// 卡片 + 阴影（两步创建）
shadow = Insert(parent, {type:"rectangle", x:cardX+4, y:cardY+4, width:cardW, height:cardH, fill:"#2D2D2D", cornerRadius:[15,25,20,10]})
card = Insert(parent, {type:"frame", x:cardX, y:cardY, width:cardW, height:cardH, fill:"#FFFFFF", cornerRadius:[15,25,20,10], stroke:"#2D2D2D", strokeWidth:2})
```

### 4.3 描边规范

| 组件 | 描边色 | 描边宽 |
|------|--------|:---:|
| 卡片 | `#2D2D2D` | 2px |
| 任务卡片 | `#2D2D2D` | 2px |
| 按钮 | 无 | — |
| 头像 | `#2D2D2D` | 2px |
| 分隔虚线 | `#2D2D2D` | 2px（虚线 6,4） |

### 4.4 间距规范（宽松留白）

| 场景 | 间距 |
|------|:---:|
| 页面左右边距 | 16px |
| 卡片内边距 | 16px |
| 卡片之间垂直间距 | 12px |
| 区域之间间距 | 24px |
| 同一卡片内元素间距 | 6-8px |
| 底部安全区 | 20px |

### 4.5 按钮规范

| 类型 | 样式 |
|------|------|
| 主按钮 | 砖红 `#B5443A` 底 + 白字 + 圆角 `[16,4,16,4]` + 高 30-36px |
| 次按钮 | 白底 + 砖红描边 1.5px + 砖红字 + 圆角 `[16,4,16,4]` |
| 文字按钮 | 无底色，砖红文字，带下划线手绘感 |
| 触控区域 | 最小 44×44px |

### 4.6 手绘装饰元素

| 元素 | 用途 | 实现 |
|------|------|------|
| 虚线分割 | 区块分隔 | 2px 黑色虚线，dash [6,4]（用多个小矩形模拟） |
| 手绘箭头 | 引导动作 | SVG path 或 AI 生图 |
| 便签胶带 | 卡片顶部装饰 | 半透明矩形 `opacity:0.7` |

---

## 五、图标规范

### 5.1 图标风格

- **风格**：手绘线稿图标（Hand-Drawn Line Icon）
- **线条**：2px 描边，`#2D2D2D` 铅笔黑
- **尺寸**：18-24px（功能图标）/ 48px（容器内图标）
- **容器**：圆角矩形 `[10,15,12,8]`，底色用对应功能强调色

### 5.2 图标库

- **首选**：Lucide 图标库（已验证可用列表见 pencil-mcp-api §5.1）
- **方向**：后续用 AI 生图替换为手绘线稿风格

### 5.3 已验证可用的 Lucide 图标

```
trophy, star, house, book-open, user, chart-column, settings, search,
plus, check, x, chevron-right, chevron-left, arrow-right, bell,
calendar, clock, edit, trash, share, download, upload, heart,
bookmark, flag, map-pin, phone, mail, lock, unlock, rotate-ccw
```

---

## 六、页面清单

| 层级 | 页面 | 设计阶段 |
|------|------|:---:|
| L1 | 首页（学习仪表盘） | 样稿完成 ✅ |
| L1 | 学习页（知识内容） | 待设计 |
| L1 | 练习页（检测与复习） | 待设计 |
| L1 | 我的（个人空间） | 待设计 |
| L2 | 分类详情（科目列表） | 待设计 |
| L3 | 科目详情（章节+课程） | 待设计 |
| L4 | 课程内容页 | 待设计 |
| L2+ | 答题页/答题结果页（多入口复用） | 待设计 |
| L2 | 错题本 | 待设计 |
| L2 | 复习日历 | 待设计 |
| L2 | 固定练习-科目选择 | 待设计 |
| L2 | 综合测验 | 待设计 |
| L2 | 学科考试 | 待设计 |
| L2 | 积分明细 | 待设计 |
| L2 | 排行榜 | 待设计 |
| L2 | 我的书桌 | 待设计 |
| L2 | 成就页 | 待设计 |
| L2 | 邀请好友 | 待设计 |
| L2 | 学习统计 | 待设计 |
| L2 | 收藏列表 | 待设计 |
| L2 | 编辑资料 | 待设计 |
| L2 | 设置 | 待设计 |

---

## 七、设计变量（Pencil .pen 文件）

```json
{
  "bg-page": {"type": "color", "value": "#FDFBF7"},
  "bg-card": {"type": "color", "value": "#FFFFFF"},
  "bg-highlight": {"type": "color", "value": "#FFF9C4"},
  "text-primary": {"type": "color", "value": "#2D2D2D"},
  "text-secondary": {"type": "color", "value": "#5D4037"},
  "text-muted": {"type": "color", "value": "#8D6E63"},
  "accent-primary": {"type": "color", "value": "#B5443A"},
  "accent-challenge": {"type": "color", "value": "#E6B566"},
  "accent-done": {"type": "color", "value": "#9BB89C"},
  "accent-aux": {"type": "color", "value": "#A8C4D8"},
  "border-color": {"type": "color", "value": "#2D2D2D"},
  "shadow-color": {"type": "color", "value": "#2D2D2D"},
  "progress-bg": {"type": "color", "value": "#F0E6D8"},
  "font-heading": {"type": "string", "value": "Kalam"},
  "font-body": {"type": "string", "value": "Patrick Hand"},
  "radius-card": {"type": "string", "value": "[15,25,20,10]"},
  "radius-task": {"type": "string", "value": "[10,15,12,8]"},
  "radius-button": {"type": "string", "value": "[16,4,16,4]"},
  "stroke-width": {"type": "number", "value": 2},
  "shadow-offset": {"type": "number", "value": 4},
  "spacing-page": {"type": "number", "value": 16},
  "spacing-card": {"type": "number", "value": 16},
  "spacing-section": {"type": "number", "value": 24}
}
```

---

## 八、品牌色调（本次设计反推）

基于设计稿主色调，建议品牌色定义如下：

| 角色 | 色值 | 使用场景 |
|------|------|------|
| **品牌主色** | `#B5443A` | Logo、主按钮、强调标记 |
| **品牌辅色** | `#2D2D2D` | 文字、描边、阴影 |
| **品牌背景色** | `#FDFBF7` | 官网背景、名片底色 |
| **品牌字体** | Kalam + Patrick Hand | 品牌标题与正文 |

---

> **修订记录**
>
> | 版本 | 日期 | 修订内容 |
> |------|------|----------|
> | V2.0 | 2026-06-22 | 完全重做：从 V1.0 暖色手帐手绘风格改为暖纸素描手绘风（Sketch Hand-Drawn），更新配色/字体/圆角/阴影规范 |
