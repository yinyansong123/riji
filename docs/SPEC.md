# 日迹（Riji）— 习惯打卡 PWA 规格

## 1. 目标与约束

- 个人自用的习惯打卡 App，以 PWA 形式运行在 iPhone（Safari「添加到主屏幕」）。
- 完全离线可用；数据只存本机 IndexedDB，无服务器、无账号。
- 部署到 GitHub Pages：仓库 `yinyansong123/riji`，站点路径 `/riji/`（Vite `base` 必须为 `/riji/`）。
- 界面语言：中文。代码标识符英文，注释中文。
- 不做：推送提醒、云同步、多用户。

## 2. 技术栈

| 项 | 选择 |
|---|---|
| 构建 | Vite + TypeScript（strict） |
| UI | Preact（含 hooks），不引入路由库、不引入 UI 组件库、不用 Tailwind |
| 样式 | 原生 CSS + CSS 自定义属性（tokens），按功能目录组织 |
| 存储 | IndexedDB，经 `idb` 库封装 |
| PWA | `vite-plugin-pwa`（generateSW，`registerType: 'autoUpdate'`），预缓存全部构建产物（含字体） |
| 展示字体 | `@fontsource-variable/fraunces`（仅 latin 子集），用于数字和英文日期；中文用系统字体 `-apple-system, "PingFang SC"` |
| 单测 | Vitest，`src/domain/` 覆盖率 ≥ 80% |
| 截图验证 | Playwright（`channel: 'chrome'`，使用本机 Chrome，不下载浏览器） |
| 部署 | GitHub Actions 构建并发布到 Pages |

## 3. 数据模型

### Habit（打卡项）
- `id`：string（随机 id）
- `name`：string，1–20 字
- `emoji`：string，单个 emoji
- `color`：`ColorKey`，取值见 §5.2 的 8 个键
- `kind`：`'check'`（完成型）| `'count'`（计数型）
- `target`：number；check 固定为 1，count 为 1–99
- `frequency`：三选一
  - `{ type: 'daily' }`
  - `{ type: 'weekdays', days: number[] }`，0=周日 … 6=周六，至少 1 天
  - `{ type: 'weekly', times: number }`，每周 1–7 次，任意哪天
- `order`：number，排序
- `archived`：boolean
- `createdAt`：ISO 字符串

### Entry（某习惯某天的记录）
- `id`：`${habitId}_${date}`（同一习惯同一天唯一）
- `habitId`、`date`（本地日期 `YYYY-MM-DD`）
- `count`：number ≥ 0；check 类型为 0 或 1
- `note`：string，可选，≤ 200 字
- `updatedAt`：ISO 字符串
- `count` 为 0 且无 note 时删除该记录

### Meta
- `lastBackupAt`：ISO 字符串，可空

### IndexedDB
- 库名 `riji`，版本 1；store：`habits`（key `id`）、`entries`（key `id`，索引 `byHabit`=habitId、`byDate`=date）、`meta`（key-value）。

## 4. 领域规则（纯函数，位于 `src/domain/`，须单测）

- 周一为一周第一天；所有日期按设备本地时区处理，禁止用 UTC 截断日期。
- `isScheduled(habit, date)`：daily 恒真；weekdays 看星期；weekly 恒真（任意天可打）。早于 `createdAt` 当天的日期不计划。
- `isDone(habit, entry)`：`entry.count >= habit.target`。
- **连续（streak）**
  - daily / weekdays：单位"天"。从今天往前数连续"计划日且完成"的天数；今天未完成不打断（从昨天开始数）；非计划日跳过、不打断。
  - weekly：单位"周"。某周完成天数 ≥ times 即达标；从本周往前数连续达标周；本周未达标不打断（从上周开始数）。
  - `currentStreak` 与 `longestStreak` 都返回 `{ value, unit: 'day' | 'week' }`。
- **完成率**：`monthRate(habit, entries, year, month, today)` = 该月截至今天、habit 创建之后的计划日中完成的比例；weekly 类型按"达标周 / 已过周"计算。无计划日返回 null。
- **今日进度**：今天计划中的未归档习惯，完成数 / 总数。weekly 类型本周已达标的，今天视为已完成。
- 补打卡：允许对过去日期打卡；禁止未来日期。

## 5. 视觉设计：纸感手账

### 5.1 原则
- 暖米白纸底，加极淡的颗粒纹理（内联 SVG noise，opacity ≤ 0.04）；深色模式为墨黑底，跟随 `prefers-color-scheme`。
- 层次靠字号对比：页面大日期、连续天数使用 Fraunces 大字号；辅助信息小字号、低对比。
- 颜色只用来区分习惯，不做无意义装饰。
- 卡片是"贴在纸上的便签"：细描边 + 很浅的投影，圆角不全部统一（卡片 18px、按钮 999px、热力格 3px）。
- 间距有节奏：区块之间大间距，区块内部紧凑。
- 禁止：默认模板感的卡片网格、渐变色块装饰、居中大标题 + 通用按钮。

### 5.2 Tokens（在 `src/styles/tokens.css` 定义，可微调但须保持方向）
- 浅色：纸 `#F5F0E6`、卡面 `#FBF8F2`、墨 `#2A2622`、次要文字 `#7A7168`、描边 `#E4DCCD`
- 深色：纸 `#1A1816`、卡面 `#23201D`、墨 `#ECE5D9`、次要文字 `#9A9187`、描边 `#35302B`
- 习惯色（ColorKey → 浅色值；深色模式提亮约 10%）：
  `mist #6F8FAF`（雾蓝）、`moss #7A8F5B`（苔绿）、`brick #B5654A`（砖红）、`mustard #C49A3A`（芥黄）、`lotus #9A7FA6`（藕紫）、`celadon #5E9C92`（青瓷）、`rose #C07A86`（烟粉）、`graphite #5E5A55`（石墨）
- 热力图 5 级：用习惯色按 0 / 25 / 50 / 75 / 100% 不透明度叠在卡面色上。
- 动效：`--dur-fast 150ms`、`--dur-normal 300ms`、`--ease-out-expo cubic-bezier(0.16,1,0.3,1)`。

### 5.3 动效
- 打卡：圆环从空心以"墨水晕开"方式填满（scale + opacity），中间出现对勾；计数型每次 +1 时数字轻弹。
- 底部弹层（sheet）从下方滑入。
- 只动画 transform / opacity；`prefers-reduced-motion: reduce` 时关闭动画。

### 5.4 iOS 适配
- `viewport-fit=cover`，使用 `env(safe-area-inset-*)`；`apple-mobile-web-app-capable`、`apple-mobile-web-app-status-bar-style: default`、`apple-touch-icon`（180px）。
- 禁止双击缩放；`-webkit-tap-highlight-color: transparent`；可长按元素加 `-webkit-touch-callout: none` 与 `user-select: none`。
- 点击区域 ≥ 44px。
- 输入框字号 ≥ 16px（避免 iOS 自动放大）。

## 6. 页面与交互

底部 Tab：「今天」「统计」「我的」。用内部状态切换，不引入路由库。

### 6.1 今天
- 顶部：大字号日期（如 "12月7日"，数字用 Fraunces）+ 星期；"今天完成 3/5" + 细进度条。
- 周条：本周一到周日 7 个圆点（全部完成实心、部分完成半实心、未完成空心、未来日期淡化）；可左右滑动或用箭头切换到前几周；点击某一天把列表切换到那天（用于补打卡），并显示"回到今天"。
- 习惯列表：只显示所选日期计划中的未归档习惯，按 `order` 排序。
  - 卡片：emoji、名称、连续天数（"🔥 连续 12 天"或"连续 3 周"）、weekly 类型显示"本周 2/3"。
  - 右侧：check 类型为圆环，点击切换完成；count 类型显示 "5 / 8"，点击 +1，左滑或点"−"可以 −1。
  - 长按卡片：弹出备注 sheet，可编辑当天备注；有备注的卡片显示一行摘要。
- 空状态：没有任何习惯时，显示一段有手账感的引导文字和"新建第一个打卡"按钮。
- 右下角或列表底部："＋ 新建"。
- 距离上次备份超过 14 天，且至少有 1 个习惯时，顶部显示一条可关闭的小提示"该备份啦"。

### 6.2 统计
- 每个未归档习惯一张卡片：当前连续、最长连续、本月完成率，加上最近 12 周的迷你热力条。
- 点击进入详情（全屏 sheet）：
  - 大字号当前连续天数
  - 全年热力图（53 周 × 7 天，习惯色），可横向滚动，默认定位到当前月份
  - 月历：可切换月份，标记完成的日期，点某天可查看或编辑记录
  - 备注时间线：按日期倒序列出有备注的记录
  - 底部操作：编辑、归档

### 6.3 我的
- 打卡项管理：列表（含已归档区，可恢复），上下移动排序，进入编辑。
- 新建 / 编辑 sheet：名称、emoji（提供约 24 个常用 emoji 网格，也允许自己输入）、颜色（8 色圆点）、类型（完成 / 计数 + 目标值）、频率（每天 / 每周固定几天 / 每周 N 次）。可删除，删除需二次确认，并说明会同时删除所有记录。
- 数据：
  - 导出备份：生成 `riji-backup-YYYYMMDD.json`。优先用 `navigator.share({ files })`（iOS 可以存到"文件"），不支持时退回到 `<a download>`；成功后更新 `lastBackupAt`。
  - 导入备份：选择 JSON 文件 → 校验格式（`app: 'riji'`、`version: 1`、字段类型）→ 二次确认"将覆盖当前全部数据" → 替换。格式错误时给出友好提示，不修改现有数据。
- 关于：版本号、"数据只保存在这台手机上"的说明。

### 6.4 备份文件格式
`{ app: 'riji', version: 1, exportedAt, habits: Habit[], entries: Entry[] }`

## 7. 目录结构（按功能组织）

```
src/
  domain/        纯函数：日期工具、调度、连续、完成率、备份校验（含 *.test.ts）
  data/          IndexedDB 仓储（habits / entries / meta / backup 的导入导出）
  state/         应用级状态 hooks（加载、变更后刷新）
  features/
    today/       今天页及其组件
    stats/       统计页、详情、热力图、月历
    settings/    我的页、习惯编辑、备份
  ui/            通用组件：Sheet、TabBar、Ring、Button、Toast、ConfirmDialog
  styles/        tokens.css、base.css、typography.css
  main.tsx, App.tsx
public/          图标（192/512/maskable/apple-touch 180）
scripts/         screenshot.mjs（Playwright 截图）
docs/            SPEC.md
```

## 8. 验收标准

1. `npm run build` 成功；`npm test` 全部通过，`src/domain` 覆盖率 ≥ 80%。
2. `npm run preview` 后，用 Playwright 在 375×812、430×932 两个尺寸下，分别截浅色和深色：今天页（有示例数据）、今天页（空状态）、统计页、习惯详情、新建 sheet、我的页。截图输出到 `screenshots/`，页面无横向溢出。
3. 示例数据由截图脚本在页面加载前直接写入 IndexedDB（`page.evaluate`，按 §3 的结构），App 代码中不包含任何示例数据注入入口。
4. 离线：构建产物由 Service Worker 预缓存；manifest 的 `start_url`、`scope` 为 `/riji/`。
5. 导出后再导入，数据完全一致（单测覆盖备份的序列化和校验）。
6. 无 `console.log` 残留；不使用 `innerHTML`。
