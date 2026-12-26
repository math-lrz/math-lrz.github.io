# mathlrz

哲学 · 数学 · 计算机 的学习笔记。 → <https://math-lrz.github.io>

一个从零手写的 Jekyll 博客：纸本底色、墨色文字、朱红印章；三个学科各用一种矿物色（哲学 · 赭石，数学 · 黛蓝，计算机 · 松绿）。支持深浅色、KaTeX 公式、代码高亮、自动目录、定义/定理/证明块、归档搜索与标签筛选、RSS。

## 发布一篇文章

在 `_posts/` 下新建文件，文件名格式为 `年-月-日-英文短名.md`，例如 `_posts/2027-01-03-cantor-diagonal.md`：

```markdown
---
title: 康托尔对角线论证
date: 2027-01-03 21:00:00 +0800
category: math            # philosophy / math / cs，不写则归为“随笔”
tags: [集合论, 无穷]
description: 一句话摘要，会显示在首页和标题下方（可选）。
---

正文从这里开始……
```

提交并推送到 `main` 分支，GitHub Actions 会自动构建，一两分钟后上线。

> 文件名里的英文短名会成为网址，例如上面的文章地址是 `/math/2027/cantor-diagonal/`。

## 写作语法速查

| 想要 | 写法 |
| --- | --- |
| 行内公式 | `$$e^{i\pi}+1=0$$`（简单的也可用 `$x^2$`） |
| 独立公式 | 单独一段，用 `$$ ... $$` 包起来，前后空行 |
| 定义 | 引用块后加一行 `{: .definition}` |
| 定理 / 引理 / 命题 / 推论 | `{: .theorem}` / `.lemma` / `.proposition` / `.corollary`，可加 `data-title="名字"` |
| 证明（末尾自动加 ∎） | `{: .proof}` |
| 例 / 注 | `{: .example}` / `{: .note}` |
| 着重号 | `*文字*`（中文显示为下加点，英文显示为斜体） |
| 脚注 | `正文[^1]`，文末 `[^1]: 内容` |

定理块示例：

```markdown
> 素数有无穷多个。
{: .theorem data-title="欧几里得"}

> 假设素数只有有限个……矛盾。
{: .proof}
```

完整示例见 [`_drafts/writing-guide.md`](_drafts/writing-guide.md)（草稿目录不会发布）。

## 本地预览（可选）

```bash
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve --drafts   # 打开 http://localhost:4000
```

## 个性化

- 站名、简介、首页引文、作者、邮箱：`_config.yml`
- 分类名称与描述：`_data/categories.yml`
- 关于页：`about.md`
- 颜色与排版：`assets/css/main.css` 顶部的变量
- 评论：在 <https://giscus.app> 生成配置后填入 `_config.yml` 的 `giscus` 一节
