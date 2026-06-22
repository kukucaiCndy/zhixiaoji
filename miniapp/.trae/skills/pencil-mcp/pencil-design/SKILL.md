---
name: "pencil-design"
description: "Pencil MCP visual design tool for creating UI pages, components, and design systems in .pen files. Invoke when user needs to create visual designs, UI mockups, page layouts, or design systems."
---

# Pencil MCP Design Skill — SOP 总入口

## 引用 Skill

本 Skill 为设计流程的**总入口**，按需引用以下子 Skill：

| 子 Skill | 说明 |
|----------|------|
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | **设计灵感引擎** — 包含 67 种风格、96 套配色、57 套字体搭配、99 条 UX 准则。在生成样图前**必须**从官方仓库拉取最新版本获取设计模式推荐 |
| [pencil-mcp-api](../pencil-mcp-api/SKILL.md) | MCP 工具 API 参考、设计模式、图标规范、颜色变量、常见陷阱、layout 检查清单 |
| [pencil-to-miniprogram](../pencil-to-miniprogram/SKILL.md) | 设计稿转微信小程序代码 |

在执行过程中：
- **生成样图前**：**必须**先从官方仓库拉取最新 `ui-ux-pro-max` 获取 5 种设计模式，再基于模式生成样图
- **MCP 操作**（batch_design / batch_get / Generate 等）：参考 `pencil-mcp-api`
- **设计稿转小程序代码**：参考 `pencil-to-miniprogram`

---

## 标准设计 SOP（8 步）

### 第 1 步：检查 Pencil MCP 就绪状态 + 创建设计文件

#### 1.1 检查 Pencil MCP 可用性

调用 `get_editor_state` 确认 Pencil MCP 可用：

```js
get_editor_state(include_schema: true)
```

- **成功** → 进入 1.2
- **失败** → 告知用户：**"Pencil MCP 尚未配置，请先完成 Pencil MCP 的安装和配置后再开始设计流程。"** 并中止流程

#### 1.2 确认标准目录结构

确认以下目录结构是否已创建：

```
doc/
├── UXDesign/              # .pen 设计文件目录
│   ├── demo.pen            # 设计样图/试稿
│   ├── design.pen          # 主设计稿（最终定稿后创建）
│   └── images/             # 图片素材目录
│       ├── icon-xxx.png
│       ├── icon-xxx-transparent.png
│       ├── bg_xxx.png
│       └── deco_xxx.png
└── interaction-design.md   # 交互设计文稿
```

如目录缺失，先创建。

#### 1.3 创建 demo.pen 和 design.pen

> **关键**：必须从本 skill 目录下的 `template.pen` 模板文件拷贝创建，不要从零新建空文件。

**模板文件位置**：

```
.codebuddy/skills/pencil-mcp/pencil-design/template.pen
```

**操作步骤**（以项目根目录为工作目录）：

1. 创建 `doc/UXDesign/` 目录
2. 从 skill 目录拷贝 `template.pen` 为 `demo.pen` 和 `design.pen`：

```bash
# 创建目录
mkdir -p doc/UXDesign

# 拷贝模板文件
cp .codebuddy/skills/pencil-mcp/pencil-design/template.pen doc/UXDesign/demo.pen
cp .codebuddy/skills/pencil-mcp/pencil-design/template.pen doc/UXDesign/design.pen
```

**Windows 环境命令**：

```cmd
mkdir "doc\UXDesign"
copy ".codebuddy\skills\pencil-mcp\pencil-design\template.pen" "doc\UXDesign\demo.pen"
copy ".codebuddy\skills\pencil-mcp\pencil-design\template.pen" "doc\UXDesign\design.pen"
```

**文件用途区分**：

| 文件 | 用途 | 使用阶段 | filePath 参数 |
|------|------|---------|--------------|
| `demo.pen` | 设计样图/风格探索试稿 | 第 3-4 步（风格探索） | `doc/UXDesign/demo.pen` |
| `design.pen` | 主设计稿（最终定稿） | 第 7-8 步（正式设计） | `doc/UXDesign/design.pen` |

> **重要**：
> - 风格探索阶段（第 3-4 步）的所有 `batch_design` / `set_variables` 等 MCP 操作，`filePath` 必须指向 `demo.pen`
> - 正式设计阶段（第 7-8 步）的所有 MCP 操作，`filePath` 必须指向 `design.pen`
> - **绝不可**在 `demo.pen` 和 `design.pen` 之间混用操作

#### 1.4 使用 design.pen 前的确认流程

> **关键**：`design.pen` 是主设计稿，在第 7 步正式开始设计前使用。由于 Pencil MCP 操作的是**当前在 Pencil 编辑器中打开的文件**，因此必须确保用户已在 Pencil 中打开 `design.pen` 文件。

**在第 7 步开始前，必须执行以下确认流程**：

1. **告知用户**需要打开 design.pen 文件：

   > "即将开始正式设计阶段，需要使用 `design.pen` 主设计稿文件。请在 Pencil 编辑器中打开以下文件：
   > `doc/UXDesign/design.pen`
   > 打开后请回复确认，我将开始在该文件中进行设计。"

2. **等待用户确认**：用户回复"已打开"或类似确认信息后，才继续后续操作。

3. **验证文件已打开**：调用 `get_editor_state` 确认当前编辑器打开的文件是 `design.pen`：

   ```js
   get_editor_state()
   ```

   - 如果返回的当前编辑器文件是 `design.pen`（或路径包含 `design.pen`）→ 继续设计
   - 如果返回的是其他文件 → 提示用户："当前 Pencil 编辑器中打开的不是 `design.pen`，请先打开 `doc/UXDesign/design.pen` 后再继续。"

4. **确认通过后**，第 7 步及之后的所有 MCP 操作的 `filePath` 参数统一使用 `doc/UXDesign/design.pen`。

---

### 第 2 步：询问设计风格偏好

从以下维度与用户沟通，明确设计方向：

| 维度 | 问题示例 |
|------|----------|
| **色彩偏好** | 喜欢什么主色调？冷色/暖色？明亮/沉稳？有参考色值吗？ |
| **设计风格** | 极简/扁平/毛玻璃/新拟态/手绘风/插画风？ |
| **字体偏好** | 衬线/无衬线？字号层级偏好？ |
| **圆角风格** | 大圆角（可爱/亲和）/ 小圆角（专业/干练）/ 直角（硬朗）？ |
| **间距偏好** | 宽松留白 / 紧凑密集？ |
| **参考灵感** | 有参考 App 或设计稿链接吗？ |
| **品牌元素** | 有 Logo、品牌色、品牌字体吗？ |

将用户的偏好**整理为结构化摘要**，供后续设计使用。

---

### 第 3 步：拉取最新 UI UX PRO MAX + 生成样图

> **关键流程**：确认风格 → 拉取最新 UI UX PRO MAX → 获取 5 种设计模式 → 新建 demo.pen → 生成 5 套样图

#### 3.1 拉取最新版 UI UX PRO MAX 获取 5 种设计模式

**在用户确认风格偏好后，必须从官方仓库拉取最新版 `ui-ux-pro-max` 获取设计灵感**。不可跳过此步骤。

> **仓库地址**：https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git

首先确保拉取最新代码：

```bash
UIUX_DIR=".trae/skills/ui-ux-pro-max"
if [ -d "$UIUX_DIR" ]; then
  cd "$UIUX_DIR" && git pull origin main
else
  git clone https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git "$UIUX_DIR"
fi
```

**步骤 A：搜索 5 种风格模式**

使用 `--domain style` 搜索不同风格关键词，获取 5 种不同的设计方式：

```bash
python3 .trae/skills/ui-ux-pro-max/scripts/search.py "<项目描述>" --domain style -n 5
```

**步骤 B：为每种风格获取完整设计系统**

对于筛选出的 5 种风格，分别调用 `--design-system` 获取该风格下的完整设计规范（色彩、字体、布局建议等）：

```bash
python3 .trae/skills/ui-ux-pro-max/scripts/search.py "<产品类型> <风格关键词1>" --design-system
python3 .trae/skills/ui-ux-pro-max/scripts/search.py "<产品类型> <风格关键词2>" --design-system
# ... 共 5 次
```

**步骤 C：补充 UX 最佳实践**

```bash
python3 .trae/skills/ui-ux-pro-max/scripts/search.py "mobile form accessibility" --domain ux
```

#### 3.2 新建 demo.pen 并生成样图

> **关键**：样图必须创建在 **`doc/UXDesign/demo.pen`** 文件中，**绝不可**写入已存在的 `doc/design.pen`。

1. 调用 `batch_design` 新建 `doc/UXDesign/demo.pen`（确保指定正确的 `filePath`）
2. 在 demo.pen 中调用 `set_variables` 设置用户确认的配色变量
3. 基于 UI UX PRO MAX 返回的 **5 种不同设计模式**，在 demo.pen 中生成 5 套设计样图
4. **使用 `FindEmptySpace` 分散放置每套样图**（见下方详细说明）
5. 每套样图完成后，使用 `get_screenshot` 截取关键页面截图

#### 3.3 使用 FindEmptySpace 避免样图重叠

> **关键**：新建的 frame 默认坐标均为 `(0, 0)`，若不手动设置位置，所有样图会堆叠在一起。**必须**使用 `FindEmptySpace` 为每套样图找到独立位置。

**正确做法**（分批执行）：

```js
// 每批处理一个 frame：先找空位，再移动
// 批次 1
pos = FindEmptySpace({width: 375, height: 812, padding: 60})
Update("frame1Id", {x: pos.x, y: pos.y})

// 批次 2
pos = FindEmptySpace({width: 375, height: 812, padding: 60})
Update("frame2Id", {x: pos.x, y: pos.y})

// ... 共 5 批
```

**原因**：`FindEmptySpace` 会考虑当前画布上已放置的节点，因此每批之间画布状态会更新，确保后续批次找到的位置不会与已放置的 frame 重叠。

**错误做法**：在同一批次中多次调用 `FindEmptySpace` 而不立即使用结果 — 因为同一批次内画布状态不变，所有 `FindEmptySpace` 可能返回相同位置。

**验证**：放置完成后，使用 `snapshot_layout({maxDepth: 0})` 检查顶层 frame 的 x/y 坐标，确认无重叠。

**样图设计要点**：
- 覆盖 UI UX PRO MAX 推荐的主要颜色方案和布局风格
- 使用 Generate 生成占位图片，背景统一为 `#FFFFFF` 白色或 `#7FB77E` 绿色
- 不使用 emoji，所有素材图片用 AI 生成
- 每套样图完成后截图保存
- **确保 filePath 指向 `doc/UXDesign/demo.pen`**，不要写入当前打开的 `design.pen`

---

### 第 4 步：用户确认风格

将 5 套样图的截图展示给用户，进行详细确认：

- 询问用户对每套样图的评价（喜欢/不喜欢什么）
- 收集反馈点：颜色、布局、圆角、字体、图标风格等
- 根据反馈调整样图
- **循环直到用户明确满意**，确认最终选择的设计方向

---

### 第 5 步：生成本项目设计 Skill

基于最终敲定的设计风格，生成项目级 design skill 文件：

```markdown
.trae/skills/pencil-design-{project-name}.md
```

**该 Skill 必须包含以下内容**：

```
# {项目名} UX 设计规范

## 设计风格
- 风格类型：xxx
- 核心关键词：xxx

## 色彩系统
- 主色：`#xxxxxx`
- 辅色：`#xxxxxx`
- 背景色：`#xxxxxx`
- 文字色：`#xxxxxx`
- 其他：xxx

## 字体系统
- 中文字体：xxx
- 英文字体：xxx
- 字号层级：xxx

## 组件规范
- 圆角规范：xxx px
- 间距规范：xxx px
- 按钮规范：xxx
- 卡片规范：xxx
- TabBar 规范：xxx
- 导航栏规范：xxx

## 图标规范
- 图标风格：xxx
- 通用图标列表：xxx

## 页面清单
- L1 - 页面名
- L2 - 页面名
- L3 - 页面名
- L4 - 页面名
```

将此文件内容也追加到项目 `doc/` 目录下的设计规范文档中。

---

### 第 6 步：更新交互设计文稿

要求用户提供项目的交互设计文稿（`interaction-design.md` 等），并做以下处理：

1. 将敲定的**视觉风格**（颜色、字体、圆角、间距等）应用到交互文稿中
2. 更新文稿中的视觉描述，使其与最终设计规范一致
3. 检查交互流程是否完整，标记所有需要设计的页面和状态

---

### 第 7 步：开始设计

#### 7.0 打开并确认 design.pen 文件

> **关键**：正式设计阶段使用 `design.pen` 文件。由于 MCP 操作的是 Pencil 编辑器中当前打开的文件，必须先确保用户已在 Pencil 中打开 `design.pen`。

**确认流程**（参见第 1.4 节详细说明）：

1. 告知用户在 Pencil 编辑器中打开 `doc/UXDesign/design.pen`
2. **等待用户确认**已打开该文件
3. 调用 `get_editor_state` 验证当前编辑器打开的确实是 `design.pen`
4. 确认通过后，所有 MCP 操作的 `filePath` 参数统一使用 `doc/UXDesign/design.pen`

> **注意**：如果用户未确认就继续，可能导致设计内容写入错误的文件，造成数据丢失或混乱。

#### 7.1 规划阶段

先分析交互文稿，规划：

- **页面数量**：列出所有 L1-L4 页面
- **通用组件**：识别可复用的组件（按钮、卡片、弹窗、对话框、进度条、TabBar、导航栏、输入框、列表项等）
- **独立页面**：每个页面的独特元素
- **素材清单**：所有需要的图片/图标/背景
- **状态清单**：每个页面需要展示的不同状态（加载态、空态、错误态、正常态等）

#### 7.2 设计设计系统页面

先创建设计系统页面，包含：
- 色板（主色、辅色、背景、文字等 swatch）
- 字体层级展示
- 通用组件库（按钮、输入框、卡片、TabBar、导航栏等）

设计系统页面使用 `reusable` 属性标记组件，方便后续实例化。

#### 7.3 生成素材页面

创建素材页面，将所有需要的素材以**占位符**形式先整理出来：

- 使用 frame + Generate 生成占位图片
- 图片背景统一为 `#FFFFFF`（白色）
- 明确标注每个素材的用途和命名
- 占位符统一放置，方便后续统一导出和去背景处理

> **提示词规范**：AI 生图提示词必须严格遵循 `pencil-mcp-api` §5.3.1 的模板，明确禁止圆角矩形容器、圆角边缘、阴影、投影、发光、渐变等效果，否则抠图后图标四周会残留边框/灰边。

#### 7.3.1 素材页用户确认流程（强制）

> **关键**：素材页生成完成后，**必须**与用户确认所有素材符合要求后才能继续后续页面设计。这是防止批量返工的关键卡点。

**确认流程**：

1. **截图展示**：使用 `get_screenshot` 截取整个素材页，展示给用户查看
2. **告知用户**：

   > "素材页已生成完成，包含 [N] 个图标 + [M] 张插画。请检查以下要点：
   > - 图标是否有圆角矩形背景框（应为无）
   > - 图标边缘是否有阴影/投影（应为无）
   > - 图标是否为扁平 2D 矢量风格
   > - 背景是否为纯白色
   > - 图标内容是否准确表达含义
   >
   > 请确认是否符合要求。如需调整，请指出具体问题；确认无误后我将开始设计页面。"

3. **等待用户确认**：用户回复"确认"或"符合要求"等肯定答复后，才可进入 7.4 步骤
4. **若用户反馈问题**：
   - 根据反馈重新生成有问题的素材（调整提示词或重新 Generate）
   - 重新截图展示，再次确认
   - **循环直到用户明确确认所有素材符合要求**
5. **未获确认前不得继续**：在用户确认素材页之前，**禁止**开始设计任何 L1-L4 页面

#### 7.4 按 L1→L4 层级生成页面

按层级顺序生成页面，每页完成后立即验证：

1. L1 页面（首页/入口页）
2. L2 页面（列表/输入页）
3. L3 页面（详情/结果页）
4. L4 页面（弹窗/抽屉）

**每个页面需考虑**：
- 正常态展示
- 加载态（骨架屏/loading 指示器）
- 空态（无数据时的展示）
- 错误态（错误提示）
- 边缘态（长文本/长列表滚动效果）

**设计约束**（贯穿全程）：
- 不得使用 emoji — 所有图标/素材只能用 AI 生图 + 去背景
- 不得自行绘制 SVG — 全部通过 AI 文生图
- 所有图片统一白色或绿色背景，方便后续抠图
- 图片统一放在 `doc/images/` 目录

#### 7.5 过程中补充素材

在页面生成过程中，如果发现需要新的通用素材或图标：

1. 立即在素材页面中增加对应的占位符
2. 记录该素材的用途和所属页面
3. 暂不处理去背景，等全部页面完成后再统一处理

#### 7.6 统一处理 ICON 背景

所有页面生成完毕后，进入批量去背景流程：

1. **导出**：使用 `export_nodes` 将所有素材页面中的图片节点导出到 `doc/images/` 目录
2. **去背景**：使用 Python Pillow 脚本批量去除白色/绿色背景，生成透明 PNG
   - 白色背景：`target_color=(255, 255, 255)`, threshold=10-30
   - 绿色背景：`target_color=(127, 183, 126)`, threshold=40-60
3. **导入**：将所有透明 PNG 通过 `Update` 更新到对应的节点 fill 引用
4. **确认**：截图确认所有 icon 显示正常

> 具体操作参考 `pencil-mcp-api` 的「5.3 素材图片/ICON 生成流程」

---

### 第 8 步：调优与交付

与用户协作调优，直到用户满意：

1. 展示完整设计稿给用户
2. 根据反馈逐项调整（布局、颜色、间距、字体、图标等）
3. 每次调整后截图确认效果
4. 循环直到用户确认**终稿**
5. 输出标准设计稿，标记 `design.pen` 为最终版本
6. 确认后可交由 `pencil-to-miniprogram` skill 进行代码生成

---

## 注意事项（总纲）

1. **MCP 依赖**：所有设计操作依赖 Pencil MCP，确保 MCP 服务正常运行
2. **UI UX PRO MAX 强制拉取**：生成样图前**必须**先从官方仓库拉取最新版 `ui-ux-pro-max` 获取设计模式，不可跳过
3. **技能引用**：设计灵感参考 `ui-ux-pro-max`（从官方仓库拉取最新版），MCP 操作参考 `pencil-mcp-api`，代码生成参考 `pencil-to-miniprogram`
4. **模板文件创建**：`demo.pen` 和 `design.pen` 必须从 skill 目录下的 `template.pen` 拷贝创建，不可从零新建空文件
5. **demo.pen 独立文件**：样图必须放在 `doc/UXDesign/demo.pen`，**绝不可**写入 `doc/design.pen`。在 `batch_design` 时务必检查 `filePath` 参数
6. **design.pen 确认流程**：第 7 步正式设计前，**必须**告知用户在 Pencil 编辑器中打开 `design.pen`，**等待用户确认**后通过 `get_editor_state` 验证，才可开始设计操作
7. **FindEmptySpace 防重叠**：新建 frame 默认坐标均为 `(0,0)`，多个 frame 会堆叠。**必须**分批调用 `FindEmptySpace` + `Update` 为每个 frame 设置独立位置，完成后用 `snapshot_layout` 验证
8. **emoji 禁令**：任何场景下都不得使用 emoji 作为设计元素
9. **生图必去背景**：所有 AI 生成的图片，最终都必须经过「导出 → 去背景 → 重新导入」流程。生图提示词必须遵循 `pencil-mcp-api` §5.3.1 模板，禁止圆角容器/阴影/渐变
10. **素材页强制确认**：第 7.3 步素材页生成后，**必须**截图展示给用户并等待确认，未获确认前不得进入 7.4 页面设计
11. **先规划后动手**：每个阶段开始前先规划，避免返工
12. **每轮验证**：每步修改后用 `snapshot_layout` + `batch_get` + 截图验证效果
13. **渐进交付**：不要一次性完成所有设计再给用户看，分阶段逐步确认