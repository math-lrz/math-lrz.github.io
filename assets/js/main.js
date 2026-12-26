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

    /* 双链：[[标题]] / [[slug|显示文字]] + 悬停预览 + 本文引用 */
    const popover = document.getElementById('wikilink-popover');
    const outlinksBlock = document.getElementById('outlinks-block');
    const outlinksList = document.getElementById('outlinks-list');
    const outlinksCount = document.getElementById('outlinks-count');
    const backlinksSection = document.getElementById('backlinks-section');

    const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
    const norm = (s) => String(s || '').trim().toLowerCase();

    const showPopover = (el, item) => {
      if (!popover || !item) return;
      popover.innerHTML = `
        <div class="popover-meta">
          <span class="cat" style="--c: var(--${esc(item.cat)})">${esc(item.catName)}</span>
          <time>${esc(item.date)}</time>
        </div>
        <p class="popover-title">${esc(item.title)}</p>
        ${item.desc ? `<p class="popover-desc">${esc(item.desc)}</p>` : ''}
      `;
      popover.hidden = false;
      const r = el.getBoundingClientRect();
      const pw = Math.min(304, window.innerWidth - 32);
      const left = Math.max(16, Math.min(r.left + r.width / 2 - pw / 2, window.innerWidth - pw - 16));
      popover.style.left = left + 'px';
      const pr = popover.getBoundingClientRect();
      const top = r.top > pr.height + 14 ? r.top - pr.height - 8 : r.bottom + 8;
      popover.style.top = Math.max(12, top) + 'px';
      requestAnimationFrame(() => popover.classList.add('is-open'));
    };

    const hidePopover = () => {
      if (!popover) return;
      popover.classList.remove('is-open');
      popover.hidden = true;
    };

    const bindPopover = (el, item) => {
      el.addEventListener('mouseenter', () => showPopover(el, item));
      el.addEventListener('focus', () => showPopover(el, item));
      el.addEventListener('mouseleave', hidePopover);
      el.addEventListener('blur', hidePopover);
    };

    fetch(window.__SEARCH_URL__ || '/search.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!Array.isArray(data) || !data.length) return;
        const byTitle = new Map();
        const bySlug = new Map();
        const byUrl = new Map();
        data.forEach((item) => {
          byTitle.set(norm(item.title), item);
          if (item.slug) bySlug.set(norm(item.slug), item);
          if (item.url) byUrl.set(item.url.replace(/\/+$/, ''), item);
        });

        const currentUrl = location.pathname.replace(/\/+$/, '');
        const outgoing = new Map();


        // 兼容 kramdown 将含 | 的单行 [[目标|别名]] 误解析为无表头 table 的情况
        prose.querySelectorAll('table').forEach((table) => {
          if (table.querySelector('thead')) return;
          const rows = [...table.querySelectorAll('tr')];
          if (rows.length !== 1) return;
          const cells = [...rows[0].querySelectorAll('td')];
          if (cells.length < 2) return;
          const joined = cells.map((td) => td.innerHTML).join('|');
          if (/\[\[[^\[\]]+\|[^\[\]]+\]\]/.test(joined)) {
            const p = document.createElement('p');
            p.innerHTML = joined;
            table.replaceWith(p);
          }
        });

        const walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT, {
          acceptNode: (node) => {
            if (!node.nodeValue || !node.nodeValue.includes('[[')) return NodeFilter.FILTER_REJECT;
            const p = node.parentElement;
            if (!p || p.closest('pre, code, kbd, samp, script, style, .katex, a, button')) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        });

        const nodes = [];
        let n;
        while ((n = walker.nextNode())) nodes.push(n);

        const re = /\[\[([^\[\]|:]+?)(?:(?:\\?\||::)([^\[\]]+?))?\]\]/g;
        nodes.forEach((node) => {
          const text = node.nodeValue;
          re.lastIndex = 0;
          let m, last = 0, changed = false;
          const frag = document.createDocumentFragment();
          while ((m = re.exec(text))) {
            changed = true;
            if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
            const target = m[1].trim();
            const alias = (m[2] || '').trim();
            const item = byTitle.get(norm(target)) || bySlug.get(norm(target));
            if (item) {
              const a = document.createElement('a');
              a.className = 'wikilink';
              a.href = item.url;
              a.textContent = alias || item.title;
              bindPopover(a, item);
              frag.appendChild(a);
              if (item.url.replace(/\/+$/, '') !== currentUrl) outgoing.set(item.url, item);
            } else {
              const span = document.createElement('span');
              span.className = 'wikilink is-missing';
              span.title = '尚未创建文章：' + target;
              span.textContent = alias || target;
              frag.appendChild(span);
            }
            last = re.lastIndex;
          }
          if (changed) {
            if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
            node.parentNode.replaceChild(frag, node);
          }
        });

        // 普通站内文章链接也纳入「本文引用」与悬停预览
        prose.querySelectorAll('a[href]').forEach((a) => {
          if (a.classList.contains('wikilink') || a.classList.contains('anchor')) return;
          try {
            const u = new URL(a.getAttribute('href'), location.origin);
            if (u.origin !== location.origin) return;
            const clean = u.pathname.replace(/\/+$/, '');
            if (clean === currentUrl) return;
            const item = byUrl.get(clean);
            if (item) { outgoing.set(item.url, item); bindPopover(a, item); }
          } catch (e) {}
        });

        if (outgoing.size && outlinksBlock && outlinksList && backlinksSection) {
          const list = [...outgoing.values()];
          outlinksList.innerHTML = list.map((item) => `
            <li>
              <a class="backlinks-item" href="${esc(item.url)}">
                <span class="backlinks-item-title">${esc(item.title)}</span>
                <span class="backlinks-item-meta">
                  <span class="cat" style="--c: var(--${esc(item.cat)})">${esc(item.catName)}</span>
                  <time>${esc(item.date)}</time>
                </span>
              </a>
            </li>
          `).join('');
          if (outlinksCount) outlinksCount.textContent = String(list.length);
          outlinksBlock.hidden = false;
          backlinksSection.hidden = false;
        }
        addEventListener('scroll', hidePopover, { passive: true });
      })
      .catch(() => {});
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
