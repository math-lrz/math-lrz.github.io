---
title: 排版示例：一篇数学笔记长什么样
date: 2026-12-25 21:00:00 +0800
category: math
description: 这是一篇草稿（放在 _drafts 里，不会发布），展示本站支持的全部写作格式。写新文章时可以照着抄。
---

这篇草稿演示本站支持的写法。`_drafts` 目录下的文件**不会**出现在线上，只在本地用 `--drafts` 预览时可见。

## 公式

行内公式用一对 `$$` 包裹：比如欧拉恒等式 $$e^{i\pi} + 1 = 0$$。简单的公式也可以用单个美元符号，例如 $a^2 + b^2 = c^2$。

独占一行的公式，前后空一行，写成：

$$
\int_{-\infty}^{\infty} e^{-x^2}\,\mathrm{d}x = \sqrt{\pi}
$$

矩阵与多行公式：

$$
A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}, \qquad
\det A = 1 \cdot 4 - 2 \cdot 3 = -2
$$

## 定义、定理与证明

> 若整数 $$p > 1$$ 的正因数只有 $$1$$ 和 $$p$$，则称 $$p$$ 为**素数**。
{: .definition}

> 素数有无穷多个。
{: .theorem data-title="欧几里得"}

> 假设素数只有有限个：$$p_1, p_2, \dots, p_n$$。令 $$N = p_1 p_2 \cdots p_n + 1$$。$$N$$ 除以任何 $$p_i$$ 都余 $$1$$，所以 $$N$$ 的素因数不在这个列表中，矛盾。
{: .proof}

> 对任意 $$n \ge 1$$，在 $$n$$ 与 $$2n$$ 之间总存在一个素数。
{: .proposition data-title="Bertrand 公设"}

> 编号是自动的：定义单独计数，定理 / 引理 / 命题 / 推论共用一个计数。
{: .note}

## 代码

```python
def sieve(n: int) -> list[int]:
    """埃拉托斯特尼筛法：返回不超过 n 的所有素数。"""
    is_prime = [True] * (n + 1)
    is_prime[0:2] = [False, False]
    for i in range(2, int(n ** 0.5) + 1):
        if is_prime[i]:
            is_prime[i * i :: i] = [False] * len(is_prime[i * i :: i])
    return [i for i, p in enumerate(is_prime) if p]
```

行内代码：`git commit -m "新文章"`。

## 引用与其他

> 凡是可以说的，都可以说清楚；凡是不可说的，必须保持沉默。
>
> —— 维特根斯坦《逻辑哲学论》

| 方法 | 时间复杂度 | 空间复杂度 |
| --- | --- | --- |
| 试除法 | $$O(n\sqrt{n})$$ | $$O(1)$$ |
| 埃氏筛 | $$O(n \log\log n)$$ | $$O(n)$$ |

强调用 *着重号*，加粗用 **粗体**，脚注这样写[^1]。

---

### 小节标题

三级标题会出现在右侧目录中（宽屏时）。

## 双链与 Obsidian 原生语法示例

可以直接用双链指向其他笔记，例如 [[writing-guide|本文自身]]，尚未创建的主题如 [[停机问题]] 会显示为虚线占位。

支持 Obsidian ==重点高亮==，以及私有批注 %% 这段话只在 Obsidian 里可见，网站上会自动隐藏 %%。

> [!theorem] Obsidian Callout 定理测试
> 这种写法在 Obsidian 实时预览里直接就是彩色卡片，发到网站上也会自动变成与站内统一的定理块。

> [!proof]
> 自动识别 `> [!proof]` 并在右下角补上证毕符号。

[^1]: 这是一条脚注，会显示在文末。
