# 工作台

`tools/wb.py build` 把一份 cheatsheet HTML 变成可以逐字编辑的工作台。

## 用户怎么用

见 README 的操作表。补充几点：

- **顶栏布局**（从左到右，按功能分组，组间用细竖线隔开）：
  - 页数条（绿 = 放得下，红 = 超出）和已选数量；
  - 撤销；
  - 划掉、恢复、扩大、缩小；
  - 字色、高亮（分体按钮：点左半边直接用上次的颜色，点小箭头选色或自定义）、加粗、清除格式；
  - 预览删后、标出本次新增、缩放；
  - 右侧：保存状态、复制清单、导出（蓝色主按钮）、操作说明（?）、更多（⋯）。
- **会改动全局的操作放在「⋯」菜单里**：一键删除划线、全部恢复（要点两次）。菜单顶上显示划线 / 已删 / 格式的数量。
- 没选中任何内容时，要选区的按钮会变灰。
- **界面语言**：`--lang zh` / `--lang en`；默认 `auto`，按页面的 `<html lang>` 选，没写就看正文里汉字多不多。

- **划掉 vs 一键删除**：
  - 「划掉」只是加删除线，页数不变，可以「恢复」；
  - 「⋯ → 一键删除划线」把所有划线内容隐藏并重排，页数立刻变；
  - 两个都能撤销。
- **预览删后**：临时隐藏划线内容，看删完的样子。
- **整块消失**：一段 / 一行 / 一题里的单位全删了，这个块会整个隐藏，不留空行和边框。
- **导出**：下载去掉删除内容、保留字色 / 高亮 / 加粗的 HTML，用 Chrome 打印成 PDF。
- **复制清单**：把所有修改按「删 / 字色 / 高亮 / 加粗 + 所在小节 + 原文」列出来，可以贴给 Claude。

## 标记存在哪里

| 打开方式 | 存储 | Claude 怎么拿到 |
|---|---|---|
| Claude artifact | artifact 数据库，文档路径由 `--doc` 决定（默认 `picks/final`） | `db_get` 这个文档 |
| 本地文件 / 自己的服务器 | 浏览器 localStorage（key 由 `--storage-key` 决定） | 用户点「复制清单」贴过来；或在控制台运行 `copy(JSON.stringify(WB.toSaved()))` 存成 `marks.json` |

## 标记格式（v3）

```json
{
  "v": 3,
  "runs": [
    {"k": "gone", "a": "1x2y3z.9a8b7c", "b": "4d5e6f.0g1h2i", "n": 12, "h": "k3j2h1", "s": "ARMA(1,1)", "t": "被删的原文……"},
    {"k": "hl", "v": "#fff3a3", "a": "…", "b": "…", "n": 5, "h": "…", "s": "…", "t": "…"}
  ],
  "lost": [],
  "units": 7574,
  "updatedAt": "2026-12-19T…"
}
```

**run** 是一串连续的、带同样标记的单位。字段含义：

| 字段 | 含义 |
|---|---|
| `k` | 标记种类：`gone` 已删、`del` 划线、`col` 字色、`hl` 高亮、`bd` 加粗 |
| `v` | 颜色（只有 `col` 和 `hl` 有） |
| `a` / `b` | 第一个 / 最后一个单位的 id |
| `n` | 单位个数 |
| `h` | 整串文字的哈希 |
| `s` | 所在小节 |
| `t` | 原文，给人和 Claude 看 |

### 为什么标记不会错位

单位 id = `哈希(小节 + 前 16 个字 + 自己).哈希(小节 + 自己 + 后 16 个字)`。

源文件改了以后，每个 run 按下面的顺序重新定位：

1. 首尾 id 都找到，且中间的文字哈希等于 `h` ⇒ 原样套上；
2. 只找到首（或尾）id，从它往后（往前）数 `n` 个单位，文字哈希也等于 `h` ⇒ 套上；
3. 都不满足 ⇒ 放进 `lost`。**不猜位置**，顶栏显示「⚠ N 处标记对不上」。

所以在别处加删内容、在标记旁边改字，都不影响。只有改了**被标记的那段文字本身**，那一个 run 才会对不上。`lost` 里的 run 会一直保存、每次加载都重试，不会被丢掉。

## Claude 怎么处理标记

每一轮：

1. **读最新标记**：
   - artifact：`db_get`，存成 `marks.json`；
   - 本地：让用户「复制清单」。
2. **理解用户想要什么**：
   - `gone` 一般就让它保持标记，不用去改源文件；
   - 用户说「删掉的东西真的不要了」，再从源文件里删；
   - 颜色、高亮、加粗保持标记即可。
3. **改源文件**（用户在聊天里提的增改）。尽量不要动被标记的文字。
4. **重建并验证**：

   ```bash
   node tools/render_math.mjs draft/cheatsheet.html build/cheatsheet.html
   python3 tools/wb.py build build/cheatsheet.html build/workbench.html …（参数和上次一样）
   python3 tools/wb.py measure build/workbench.html --marks marks.json
   ```

   - 「marks not found」必须是 0；
   - 不是 0，就用 `WB.runs()` / `lost` 找出是哪段，在新位置重新标（改 `marks.json` 或用工作台），或者告诉用户。
5. **发布前再读一次标记**（用户可能在你重建的时候又改了），确认还是 0 个对不上。
6. **发布**（artifact）或把文件交给用户，汇报两三行。

### 发布成 Claude artifact

- 把 `build/workbench.html` 作为 `index.html` 发布。
- 声明 capability：
  - `db`：存标记；
  - `downloads`：「导出干净版」用。
- 已经有标记（比如本地做的）想带进 artifact：`wb.py build … --seed-marks marks.json`。页面第一次打开时，如果数据库里没有 v3 标记，就把这份写进去。也可以直接用 `db_write` 写。

### 用 Claude 导出 PDF

```bash
python3 tools/wb.py export build/workbench.html build/clean.html --marks marks.json --pdf build/clean.pdf
```

输出里的 `PDF pages` 必须等于目标页数。

## 页数估算

- 顶栏的页数是在浏览器里按 `--cols` 栏、`--paper` 纸张实时算的：
  - 已满的栏数 + 最后一栏的填充比例，再除以每页栏数。
- 和真实 PDF 可能差 ±0.04 页。所以：
  - 「刚好 N 页」的判断以 `wb.py export --pdf` 为准；
  - 估算目标定在 N − 0.05 到 N − 0.01。
- `--no-tighten` 关掉自动收紧：默认会把最后一行只剩几个字的段落字距略微收紧，省一行。

## 调试

- 控制台里的 `window.WB` 提供：`units`、`SID`、`T`、`runs()`、`toSaved()`、`loadSaved(obj)`、`state()`、`cleanHTML()`、`measurePages()`。
- `window.WB_MARKS = {...}` 写在页面加载前，会代替 localStorage 作为初始标记。`wb.py` 就是这样注入的。
