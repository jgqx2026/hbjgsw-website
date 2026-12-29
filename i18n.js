/* 精耕生物官网 · 全站英文自动翻译 + 站内搜索（PC / 手机同一套，运行时零网络依赖）
   词典 i18n-en.json、索引 search-index.json 由 verify/_build_i18n_search.py 生成 */
(function () {
  'use strict';
  var DICT = {}, IDX = [], orig = new Map(), lang = 'zh', dictReady = false, idxReady = false, pending = false;
  try { if (localStorage.getItem('jg-lang') === 'en') lang = 'en'; } catch (e) {}

  var CSS = [
    '.jg-tools{display:flex;align-items:center;gap:6px;margin-left:auto;flex:none}',
    '.jg-btn{width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(13,43,69,.20);border-radius:3px;background:#fff;color:var(--blue);font-family:var(--num);font-size:12px;font-weight:700;letter-spacing:.04em;cursor:pointer;transition:background .2s,border-color .2s,color .2s;padding:0}',
    '.jg-btn:hover,.jg-btn:focus-visible{background:var(--ink);border-color:var(--ink);color:#fff;outline:none}',
    '.jg-btn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}',
    '.jg-btn.on{background:var(--ink);border-color:var(--ink);color:#e9d3a2}',
    '.jg-mask{position:fixed;inset:0;z-index:9998;background:rgba(9,30,52,.52);display:none}',
    '.jg-mask.show{display:block}',
    '.jg-panel{position:relative;z-index:9999;width:min(600px,92vw);margin:11vh auto 0;background:#fff;border-radius:5px;box-shadow:0 24px 70px rgba(6,26,48,.30);border-top:3px solid #b08a4a;overflow:hidden}',
    '.jg-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line)}',
    '.jg-input{flex:1;border:0;outline:none;font-family:inherit;font-size:16px;color:var(--ink);background:transparent;min-width:0}',
    '.jg-close{border:0;background:transparent;color:#69809a;font-size:20px;line-height:1;cursor:pointer;padding:2px 6px}',
    '.jg-tip{padding:9px 16px;font-size:12px;color:#7d93a8;border-bottom:1px solid var(--line)}',
    '.jg-list{max-height:56vh;overflow-y:auto;padding:6px 0}',
    '.jg-res{display:block;padding:12px 16px;text-decoration:none;border-bottom:1px solid rgba(13,43,69,.06);transition:background .18s}',
    '.jg-res:hover,.jg-res:focus-visible{background:#f2f7fc;outline:none}',
    '.jg-rt{font-family:var(--serif);font-weight:700;font-size:17px;color:var(--ink);display:flex;align-items:baseline;gap:9px}',
    '.jg-rt small{font-family:var(--num);font-weight:400;font-size:10px;letter-spacing:.14em;color:var(--blue)}',
    '.jg-rs{font-size:12.5px;line-height:1.6;color:#69809a;margin-top:5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.jg-empty{padding:26px 16px;text-align:center;color:#7d93a8;font-size:14px}',
    '@media (max-width:860px){html[lang="en"] .navslogan span:last-of-type,html[lang="en"] .navslogan i{display:none}}',
    '@media (max-width:860px){.jg-tools{order:2;gap:5px;margin-left:0;margin-right:7px}.jg-btn{width:29px;height:29px;font-size:11px}.jg-btn svg{width:15px;height:15px}.jg-panel{width:92vw;margin:7vh auto 0}.jg-input{font-size:15px}.jg-list{max-height:62vh}}'
  ].join('\n');

  function css() {
    var s = document.createElement('style'); s.id = 'jg-widget-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function svgSearch() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 L21 21"/></svg>';
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e;
  }

  var btnEn, mask, input, list, tip;
  function build() {
    var nav = document.querySelector('.navin'), tel = document.querySelector('.telbtn');
    if (!nav) return;
    var tools = el('div', 'jg-tools');
    btnEn = el('button', 'jg-btn', 'EN');
    btnEn.type = 'button'; btnEn.title = 'Switch to English / 切换英文'; btnEn.setAttribute('aria-label', 'Switch to English');
    var btnS = el('button', 'jg-btn'); btnS.type = 'button'; btnS.innerHTML = svgSearch();
    btnS.title = '站内搜索'; btnS.setAttribute('aria-label', '站内搜索');
    btnEn.addEventListener('click', toggleLang);
    btnS.addEventListener('click', openSearch);
    tools.appendChild(btnEn); tools.appendChild(btnS);
    var menu = document.querySelector('.menu');
    if (window.innerWidth > 860 && menu) menu.appendChild(tools);
    else nav.insertBefore(tools, tel || null);

    mask = el('div', 'jg-mask');
    var panel = el('div', 'jg-panel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    var head = el('div', 'jg-head');
    input = el('input', 'jg-input'); input.type = 'search'; input.placeholder = '搜索栏目、产品、专利…'; input.setAttribute('aria-label', '站内搜索关键词');
    var close = el('button', 'jg-close', '×'); close.type = 'button'; close.setAttribute('aria-label', '关闭');
    head.appendChild(input); head.appendChild(close);
    tip = el('div', 'jg-tip', '输入关键词，回车或即时查看结果');
    list = el('div', 'jg-list');
    panel.appendChild(head); panel.appendChild(tip); panel.appendChild(list);
    mask.appendChild(panel); document.body.appendChild(mask);
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var f = list.querySelector('.jg-res'); if (f) location.href = f.href; }
      if (e.key === 'Escape') closeSearch();
    });
    close.addEventListener('click', closeSearch);
    mask.addEventListener('click', function (e) { if (e.target === mask) closeSearch(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSearch(); });
  }

  function loadDict(cb) {
    if (dictReady) { cb(); return; }
    if (pending) { setTimeout(function () { loadDict(cb); }, 120); return; }
    pending = true;
    fetch('i18n-en.json').then(function (r) { return r.json(); }).then(function (d) {
      DICT = d || {}; dictReady = true; pending = false; cb();
    }).catch(function () { pending = false; });
  }
  function applyEn() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || (p.closest && p.closest('.jg-mask,.jg-tools,script,style'))) continue;
      var raw = n.nodeValue, key = raw.replace(/\s+/g, ' ').trim();
      if (!key || !DICT[key]) continue;
      if (!orig.has(n)) orig.set(n, raw);
      n.nodeValue = DICT[key];
    }
    document.documentElement.lang = 'en';
    if (btnEn) { btnEn.textContent = '中'; btnEn.classList.add('on'); btnEn.title = '切换中文'; }
  }
  function applyZh() {
    orig.forEach(function (v, n) { if (n && n.nodeValue !== undefined) n.nodeValue = v; });
    orig.clear(); document.documentElement.lang = 'zh-CN';
    if (btnEn) { btnEn.textContent = 'EN'; btnEn.classList.remove('on'); btnEn.title = 'Switch to English / 切换英文'; }
  }
  function toggleLang() {
    if (lang === 'zh') { loadDict(function () { applyEn(); lang = 'en'; try { localStorage.setItem('jg-lang', 'en'); } catch (e) {} }); }
    else { applyZh(); lang = 'zh'; try { localStorage.setItem('jg-lang', 'zh'); } catch (e) {} }
  }

  function loadIdx() {
    if (idxReady) return Promise.resolve();
    return fetch('search-index.json').then(function (r) { return r.json(); }).then(function (d) { IDX = d || []; idxReady = true; }).catch(function () { IDX = []; });
  }
  function openSearch() {
    mask.classList.add('show'); document.body.style.overflow = 'hidden';
    input.value = ''; list.textContent = ''; input.focus();
    loadIdx().then(render);
  }
  function closeSearch() {
    if (!mask) return;
    mask.classList.remove('show'); document.body.style.overflow = '';
  }
  function pool(it) {
    return (it.t + ' ' + (it.h || []).join(' ') + ' ' + it.s + ' ' + (it.k || []).join(' ') + ' ' + (it.e || []).join(' ')).toLowerCase();
  }
  function render() {
    if (!list) return;
    var q = (input.value || '').trim().toLowerCase();
    list.textContent = '';
    if (!q) { tip.textContent = '输入关键词，回车或即时查看结果'; return; }
    var terms = q.split(/\s+/), out = [];
    IDX.forEach(function (it) {
      var p = pool(it), t = it.t.toLowerCase(), h = (it.h || []).join(' ').toLowerCase(), sc = 0;
      terms.forEach(function (w) {
        if (p.indexOf(w) < 0) { sc = -999; return; }
        sc += 1 + (t.indexOf(w) >= 0 ? 5 : 0) + (h.indexOf(w) >= 0 ? 3 : 0);
      });
      if (sc > 0) out.push({ it: it, sc: sc });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    tip.textContent = '找到 ' + out.length + ' 个相关页面';
    if (!out.length) { list.appendChild(el('div', 'jg-empty', lang === 'en' ? 'No results found' : '未找到相关内容，换个关键词试试')); return; }
    out.slice(0, 10).forEach(function (o) {
      var a = el('a', 'jg-res'); a.href = o.it.u;
      var t = el('div', 'jg-rt'); t.appendChild(document.createTextNode(o.it.t));
      t.appendChild(el('small', '', o.it.u.replace('.html', '').toUpperCase()));
      a.appendChild(t); a.appendChild(el('div', 'jg-rs', o.it.s)); list.appendChild(a);
    });
  }

  function init() { css(); build(); if (lang === 'en') loadDict(applyEn); else loadDict(function () {}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
