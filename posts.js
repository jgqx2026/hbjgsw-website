/* 企业新闻 / 团队风采：读取本机发布台的图文视频记录并渲染（纯 DOM API，内容全部转义）
   企业简介页内两个折叠区各一个容器，按 data-type 分别取数，互不干扰 */
(function () {
  'use strict';
  function el(tag, cls, text) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text != null) x.textContent = text;
    return x;
  }
  function mediaUrl(path) {
    var fn = String(path || '').split('/').pop();
    return '/api/media?f=' + encodeURIComponent(fn);
  }
  function media(p, cls) {
    var w = el('div', cls);
    (p.images || []).forEach(function (f) {
      var im = document.createElement('img');
      im.src = mediaUrl(f); im.alt = p.title || ''; im.loading = 'lazy';
      w.appendChild(im);
    });
    if (p.video) {
      var v = document.createElement('video');
      v.src = mediaUrl(p.video); v.controls = true; v.preload = 'metadata';
      w.appendChild(v);
    }
    return w;
  }
  function card(p, isTeam) {
    var a = el('article', isTeam ? 'tcard' : 'post');
    if (isTeam) {
      var m = media(p, 'tcard-media');
      if (m.childNodes.length) a.appendChild(m);
      a.appendChild(el('time', 'post-time', p.date || String(p.ts || '').slice(0, 10)));
      a.appendChild(el('h4', 'tcard-t', p.title));
      if (p.text) a.appendChild(el('p', 'tcard-x', p.text));
    } else {
      a.appendChild(el('time', 'post-time', p.date || String(p.ts || '').slice(0, 10)));
      a.appendChild(el('h4', 'post-t', p.title));
      if (p.text) a.appendChild(el('div', 'post-text', p.text));
      var mm = media(p, 'post-media');
      if (mm.childNodes.length) a.appendChild(mm);
    }
    return a;
  }
  function render(box) {
    var type = box.getAttribute('data-type') === 'team' ? 'team' : 'news';
    var isTeam = box.classList.contains('team-posts');
    fetch('/api/posts?type=' + type).then(function (r) { return r.json(); }).then(function (d) {
      var list = (d && d.items) || [];
      box.textContent = '';
      if (!list.length) {
        box.appendChild(el('p', 'posts-empty', '暂无内容。'));
        return;
      }
      list.forEach(function (p) { box.appendChild(card(p, isTeam)); });
    }).catch(function () {
      box.textContent = '';
      box.appendChild(el('p', 'posts-empty', '内容读取失败，请稍后再试。'));
    });
  }
  document.querySelectorAll('.posts[data-type]').forEach(render);
})();
