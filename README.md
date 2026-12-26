# mathlrz

哲学 · 数学 · 计算机 · 随笔 → <https://math-lrz.github.io>

一个从零手写的 Jekyll 博客：纸本底色、墨色文字、朱红印章。四个栏目各用一种矿物色（哲学 · 赭石，数学 · 黛蓝，计算机 · 松绿，随笔 · 水墨）。首页即文章归档，支持深浅色、KaTeX 公式、代码高亮、自动目录、定义/定理/证明块、**双链（`[[wikilink]]` + 悬停预览 + 自动反向链接）**、搜索与自定义标签筛选、RSS。

仓库已预配置为 **Obsidian 开箱即用工作库**（内置 `obsidian-git`、`templater-obsidian`、`dataview` 三个官方插件及模板、快捷键、控制台）。

## 在 Obsidian 中使用（推荐）

1. 把本仓库克隆到本地：
   ```bash
   git clone https://github.com/math-lrz/math-lrz.github.io.git
   ```
   （或用 GitHub Desktop 克隆一次，以后日常完全不用再打开它。）
2. 打开 Obsidian → **打开本地仓库** → 选择 `math-lrz.github.io` 文件夹。
3. 弹窗提示受限模式时，点击 **信任作者并启用插件**（三个插件已随仓库内置，无需联网下载）。
4. 打开根目录的 `写作控制台.md`，日常只需记住几个快捷键：
   - `Alt + N`：新建博客文章或草稿（自动填好日期、分类并放进 `_posts/`）
   - `Alt + P`：一键提交并推送到 GitHub（约 1 分钟自动部署上线）
   - `Alt + G`：打开侧边栏 Git 变更面板（可逐文件对比 Diff、单独暂存或撤回）
   - `Alt + H`：查看提交历史
   - `Ctrl/Cmd + V`：直接粘贴图片（自动存进 `assets/img/posts/`，本地与网站同步显示）

> 移动端 Obsidian 使用 `obsidian-git` 时，需在插件设置里填入你的 GitHub Personal Access Token 与仓库地址。

## 分类

- `philosophy` — 哲学（`/philosophy/`）
- `math` — 数学（`/math/`）
- `cs` — 计算机（`/cs/`）
- `notes` — 随笔（`/notes/`）

## 写作语法（Obsidian 与网站完全互通）

| 想要 | 写法 |
| --- | --- |
| 双链（标题 / 文件名 / 别名 / 锚点） | `[[文章标题]]`、`[[2026-12-26-slug]]`、`[[标题\|别名]]`、`[[标题#小节]]` |
| 粘贴图片 | `![[图片.png]]` 或 `![[图片.png\|500]]`（自动读取 `assets/img/posts/`） |
| 行内 / 独立公式 | `$x^2$`、`$$e^{i\pi}+1=0$$`、块级 `$$ ... $$` |
| 定义 / 定理 / 证明 / 例 / 注 | `> [!definition] 名称`、`> [!theorem] 名称`、`> [!proof]`、`> [!example]`、`> [!note]`（也兼容 `{: .theorem}`） |
| 高亮 / 私有批注 | `==重点==`；`%%仅本地可见的批注%%` |
| 脚注 | `正文[^1]`，文末 `[^1]: 内容` |

## 个性化

- 站名、印章、扉句、作者、邮箱：`_config.yml`
- 四个分类的名称与描述：`_data/categories.yml`
- 关于页：`about.md`
- 颜色与排版：`assets/css/main.css` 顶部的变量
- 评论：在 <https://giscus.app> 生成配置后填入 `_config.yml` 的 `giscus` 一节
