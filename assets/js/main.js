/* pwned.com.br — interações do perfil acadêmico */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------- tema claro/escuro ---------- */
  const root = document.documentElement;
  const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
  $('#themeToggle')?.addEventListener('click', () => {
    const current = root.dataset.theme || (prefersDark() ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* armazenamento indisponível */ }
  });

  /* ---------- toast + copiar ---------- */
  const toast = $('#toast');
  let toastTimer;
  const notify = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  };
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
    }
    notify('Copiado para a área de transferência');
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]');
    if (btn) copy(btn.dataset.copy);
  });

  /* ---------- citações ---------- */
  const CITES = {
    sbrc2026: {
      abnt: 'MARTINS, Lucas A.; QUINCOZES, Camilla B.; SIERVO, Giovanni; QUINCOZES, Silvio E.; LUIZELLI, Marcelo Caggiani. From Red Flags to Detection Rules: An LLM-driven Pipeline for Real-Time GOOSE Intrusion Detection and Prevention. In: SALÃO DE FERRAMENTAS - SIMPÓSIO BRASILEIRO DE REDES DE COMPUTADORES E SISTEMAS DISTRIBUÍDOS (SBRC), 2026. Anais Estendidos [...]. Porto Alegre: Sociedade Brasileira de Computação, 2026. DOI: https://doi.org/10.5753/sbrc_estendido.2026.23263.',
      apa: 'Martins, L. A., Quincozes, C. B., Siervo, G., Quincozes, S. E., & Luizelli, M. C. (2026). From red flags to detection rules: An LLM-driven pipeline for real-time GOOSE intrusion detection and prevention. In Anais Estendidos do Simpósio Brasileiro de Redes de Computadores e Sistemas Distribuídos (SBRC) — Salão de Ferramentas. Sociedade Brasileira de Computação. https://doi.org/10.5753/sbrc_estendido.2026.23263',
      bibtex: `@inproceedings{martins2026redflags,
  author    = {Lucas A. Martins and Camilla B. Quincozes and Giovanni Siervo and Silvio E. Quincozes and Marcelo Caggiani Luizelli},
  title     = {From Red Flags to Detection Rules: An {LLM}-driven Pipeline for Real-Time {GOOSE} Intrusion Detection and Prevention},
  booktitle = {Anais Estendidos do Simp{\\'o}sio Brasileiro de Redes de Computadores e Sistemas Distribu{\\'i}dos (SBRC) -- Sal{\\~a}o de Ferramentas},
  year      = {2026},
  publisher = {Sociedade Brasileira de Computa{\\c{c}}{\\~a}o},
  address   = {Porto Alegre, RS, Brasil},
  doi       = {10.5753/sbrc_estendido.2026.23263},
  url       = {https://sol.sbc.org.br/index.php/sbrc_estendido/article/view/42585}
}`
    }
  };

  const modal = $('#citeModal');
  const body = $('#citeBody');
  let currentCite = null;
  const showFmt = (fmt) => {
    $$('.modal__tabs [data-fmt]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.fmt === fmt)));
    body.textContent = CITES[currentCite][fmt];
    body.classList.toggle('is-prose', fmt !== 'bibtex');
    body.dataset.fmt = fmt;
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cite]');
    if (!btn || !CITES[btn.dataset.cite]) return;
    currentCite = btn.dataset.cite;
    showFmt('abnt');
    if (typeof modal.showModal === 'function') modal.showModal();
  });
  $$('.modal__tabs [data-fmt]').forEach(b => b.addEventListener('click', () => showFmt(b.dataset.fmt)));
  $('[data-close]', modal)?.addEventListener('click', () => modal.close());
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  $('#citeCopy')?.addEventListener('click', () => copy(body.textContent));

  /* ---------- busca + filtros ---------- */
  const q = $('#q');
  const pubs = $$('#pubs .pub');
  const pubsEmpty = $('#pubsEmpty');
  let year = 'all';

  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // destaca termos dentro de nós de texto (sem tocar em atributos)
  const clearMarks = (el) => $$('mark', el).forEach(m => m.replaceWith(document.createTextNode(m.textContent)));
  const highlight = (el, term) => {
    if (!term) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.parentElement.closest('button, script, style')) continue;
      if (norm(n.nodeValue).includes(term)) hits.push(n);
    }
    hits.forEach(n => {
      const text = n.nodeValue, low = norm(text);
      const frag = document.createDocumentFragment();
      let i = 0, j;
      while ((j = low.indexOf(term, i)) !== -1) {
        frag.append(text.slice(i, j));
        const m = document.createElement('mark');
        m.textContent = text.slice(j, j + term.length);
        frag.append(m);
        i = j + term.length;
      }
      frag.append(text.slice(i));
      n.replaceWith(frag);
    });
  };

  const apply = () => {
    const term = norm(q.value.trim());
    let visible = 0;
    pubs.forEach(p => {
      clearMarks(p); p.normalize();
      const hay = norm(p.textContent + ' ' + (p.dataset.keywords || ''));
      const ok = (year === 'all' || p.dataset.year === year) && (!term || hay.includes(term));
      p.classList.toggle('is-hidden', !ok);
      if (ok) { visible++; highlight(p, term); }
    });
    pubsEmpty.hidden = visible > 0;
    $('#pubCount').textContent = String(visible);

    $$('.repo[data-searchable], #repos .repo').forEach(r => {
      const hay = norm(r.textContent + ' ' + (r.dataset.keywords || ''));
      r.classList.toggle('is-hidden', !!term && !hay.includes(term));
    });

    $$('#interests [data-q]').forEach(b => b.setAttribute('aria-pressed', String(!!term && norm(b.dataset.q) === term)));
  };

  q.addEventListener('input', apply);
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('publicacoes').scrollIntoView();
    if (e.key === 'Escape') { q.value = ''; apply(); q.blur(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault(); q.focus();
    }
  });
  $$('.filter').forEach(b => b.addEventListener('click', () => {
    year = b.dataset.year;
    $$('.filter').forEach(x => x.classList.toggle('is-active', x === b));
    apply();
  }));
  $$('#interests [data-q]').forEach(b => b.addEventListener('click', () => {
    q.value = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.q;
    apply();
    if (q.value) document.getElementById('publicacoes').scrollIntoView();
  }));

  /* ---------- aba ativa conforme a rolagem ---------- */
  const tabs = $$('.tabs a');
  const sections = tabs.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const setActive = (id) => tabs.forEach(a => a.classList.toggle('is-active', a.hash === '#' + id));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- repositórios do GitHub ---------- */
  const reposEl = $('#repos');
  const USER = 'lucastuxnet';
  const SKIP = new Set([`${USER}.github.io`, 'IDS_LLM_IEC61850', 'GOOSE_Conversor']);
  const LANG_COLORS = { Python: '#3572a5', 'Jupyter Notebook': '#da5b0b', P4: '#7055b5', C: '#555555', 'C++': '#f34b7d', JavaScript: '#f1e05a', HTML: '#e34c26', TeX: '#3d6117', Shell: '#89e051', TypeScript: '#3178c6' };
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (d) => new Date(d).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });

  fetch(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=100`, { headers: { Accept: 'application/vnd.github+json' } })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(list => {
      const repos = list.filter(r => !r.fork && !r.archived && !SKIP.has(r.name)).slice(0, 6);
      if (!repos.length) { reposEl.innerHTML = '<p class="empty">Nenhum repositório público encontrado.</p>'; return; }
      reposEl.innerHTML = repos.map(r => `
        <a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
          <h3>${esc(r.name)}</h3>
          <p>${esc(r.description || 'Sem descrição.')}</p>
          <span class="repo__meta">
            ${r.language ? `<span><i class="dot" style="background:${LANG_COLORS[r.language] || 'var(--muted)'}"></i>${esc(r.language)}</span>` : ''}
            ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ''}
            <span>Atualizado em ${fmtDate(r.pushed_at || r.updated_at)}</span>
          </span>
        </a>`).join('');
      apply();
    })
    .catch(() => {
      reposEl.innerHTML = `<p class="empty">Não foi possível carregar os repositórios agora. <a href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noopener">Ver no GitHub</a>.</p>`;
    });

  $('#year').textContent = new Date().getFullYear();
})();
