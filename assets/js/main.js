(() => {
  'use strict';
  const root = document.documentElement;

  /* 深浅色切换 */
  const toggle = document.getElementById('theme-toggle');
  const setTheme = (t, save) => {
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
    const frame = document.querySelector('iframe.giscus-frame');
    if (frame) frame.contentWindow.postMessage({ giscus: { setConfig: { theme: t } } }, 'https://giscus.app');
  };
  if (toggle) toggle.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
  });

  /* 文章页 */
  const prose = document.querySelector('.post .prose');
  if (prose) {
    const headings = [...prose.querySelectorAll('h2[id], h3[id]')];

    // 目录
    const toc = document.querySelector('.toc');
    let tocLinks = [];
    if (toc && headings.length >= 3) {
      const ol = document.createElement('ol');
      headings.forEach((h) => {
        const li = document.createElement('li');
        li.className = 'toc-' + h.tagName.toLowerCase();
        const a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.trim();
        li.appendChild(a);
        ol.appendChild(li);
        tocLinks.push(a);
      });
      const title = document.createElement('p');
      title.className = 'toc-title';
      title.textContent = '目录';
      toc.append(title, ol);
      toc.hidden = false;
    }

    // 标题锚点
    headings.forEach((h) => {
      const a = document.createElement('a');
      a.className = 'anchor';
      a.href = '#' + h.id;
      a.textContent = '#';
      a.setAttribute('aria-label', '本节链接');
      h.prepend(a);
    });

    // 代码块：语言标签 + 复制按钮
    prose.querySelectorAll('div.highlighter-rouge').forEach((block) => {
      const m = block.className.match(/language-(\S+)/);
      const lang = m && m[1] !== 'plaintext' && m[1] !== 'text' ? m[1] : '';
      const bar = document.createElement('div');
      bar.className = 'code-bar';
      const label = document.createElement('span');
      label.textContent = lang;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '复制';
      btn.addEventListener('click', async () => {
        const code = block.querySelector('code');
        try {
          await navigator.clipboard.writeText(code ? code.innerText : '');
          btn.textContent = '已复制';
        } catch (e) {
          btn.textContent = '复制失败';
        }
        setTimeout(() => { btn.textContent = '复制'; }, 1600);
      });
      bar.append(label, btn);
      block.prepend(bar);
    });

    // 阅读进度 + 目录高亮
    const bar = document.querySelector('.progress span');
    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = prose.getBoundingClientRect();
      const total = rect.height - innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, -rect.top / (total > 0 ? total : 1)));
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      if (tocLinks.length) {
        let idx = -1;
        headings.forEach((h, i) => { if (h.getBoundingClientRect().top < 120) idx = i; });
        tocLinks.forEach((a, i) => a.classList.toggle('is-active', i === idx));
      }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* 归档页：标题搜索 + 标签筛选 */
  const filter = document.getElementById('archive-filter');
  if (filter) {
    const input = document.getElementById('archive-search');
    const chips = [...filter.querySelectorAll('[data-tag]')];
    const items = [...document.querySelectorAll('.post-item')];
    const groups = [...document.querySelectorAll('.year-group')];
    const none = document.getElementById('archive-none');
    let tag = new URLSearchParams(location.search).get('tag') || '';

    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const tags = (li.dataset.tags || '').split('|');
        const ok = (!q || li.dataset.title.toLowerCase().includes(q)) && (!tag || tags.includes(tag));
        li.hidden = !ok;
        if (ok) shown++;
      });
      groups.forEach((g) => { g.hidden = !g.querySelector('.post-item:not([hidden])'); });
      chips.forEach((c) => c.classList.toggle('is-active', c.dataset.tag === tag));
      if (none) none.hidden = shown > 0 || items.length === 0;
    };

    chips.forEach((c) => c.addEventListener('click', () => {
      tag = tag === c.dataset.tag ? '' : c.dataset.tag;
      history.replaceState(null, '', tag ? '?tag=' + encodeURIComponent(tag) : location.pathname);
      apply();
    }));
    input.addEventListener('input', apply);
    apply();
  }
})();
