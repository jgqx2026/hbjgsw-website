/* 精耕生物新版官网 · 统一表单提交（真实 POST /api/lead，非示意弹窗） */
(function () {
  'use strict';
  var TEL = '139-7131-6013';
  var TUNNEL_LEAD_URL = ''; // 临时 Serveo 域名已轮换失效；静态站直接走万小智 HTTPS 备用表单，生产同源 /api 由 ECS 承接。

  function box(form) {
    var m = form.querySelector('.lead-msg');
    if (!m) {
      m = document.createElement('div');
      m.className = 'lead-msg';
      m.setAttribute('role', 'status');
      m.setAttribute('aria-live', 'polite');
      form.appendChild(m);
    }
    return m;
  }
  function say(m, cls, text) {
    m.className = 'lead-msg show ' + cls;
    m.textContent = text;
  }
  function val(form, n) {
    var el = form.elements[n];
    return el && typeof el.value === 'string' ? el.value.trim() : '';
  }

  /* 万小智表单直投兜底：后端隧道断开/轮换空窗时，仍能把留言送进万小智后台触发 2000 条免费短信 */
  function wanwangFallback(payload){
    try{
      var f=document.createElement('form');
      f.method='POST';
      f.action='https://c752772310jkc.scd.wanwang.xin/FormRunTime/PostFormData?formId=68999de6c89cf11c284e14b0&languageId=2&languageCultrue=zh-CN';
      f.target='jg_ww_'+Date.now();
      f.style.display='none';
      var ifr=document.createElement('iframe'); ifr.name=f.target; ifr.style.display='none';
      document.body.appendChild(ifr); document.body.appendChild(f);
      var summary=['来源：新版官网 '+(payload.kind==='job'?'简历投递':'在线留言')+'（'+(payload.page||'www.hbjgsw.com')+'）',
        '姓名：'+(payload.name||'')+'　手机：'+(payload.phone||''),
        payload.company?'公司：'+payload.company:'', payload.post?'岗位：'+payload.post:'',
        payload.product?'产品：'+payload.product:'', payload.msg?'内容：'+payload.msg:''].filter(Boolean).join('\n');
      var data={'ftxt_ftem_6_-1489180445':payload.name||'','ftxt_ftem_4_336333993':'823533826@qq.com',
        'ftxt_ftem_7_-141529300':payload.phone||'','ftxt_ftem_5_-1720819024':payload.place||'湖北红安',
        'ftxt_ftem_8_-1743168223':String(summary).slice(0,900)};
      for(var k in data){var i=document.createElement('input');i.type='hidden';i.name=k;i.value=data[k];f.appendChild(i);}
      f.submit();
      setTimeout(function(){ try{f.remove();ifr.remove();}catch(e){} },8000);
    }catch(e){}
  }
  document.querySelectorAll('form.js-lead').forEach(function (form) {
    // 隐私告知 + 蜜罐（防自动灌水）
    if (!form.querySelector('.privacy-note')) {
      var p = document.createElement('p');
      p.className = 'privacy-note';
      p.textContent = '您填写的信息仅用于本次业务联系与内部留档，不会对外公开；提交即表示同意。';
      form.appendChild(p);
    }
    var hp = document.createElement('input');
    hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off';
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    form.appendChild(hp);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = box(form);
      var btn = form.querySelector('button[type=submit], .pf-submit');
      var name = val(form, 'name'), phone = val(form, 'phone');
      if (name.length < 2) { say(m, 'err', '请填写您的姓名（至少 2 个字）。'); return; }
      if (!/^1[3-9]\d{9}$/.test(phone)) { say(m, 'err', '请填写正确的 11 位手机号，方便我们回电。'); return; }
      var miss = null;
      form.querySelectorAll('[required]').forEach(function (el) {
        if (!miss && el.name !== 'name' && el.name !== 'phone' && !String(el.value || '').trim()) {
          miss = el.getAttribute('placeholder') || el.name;
        }
      });
      if (miss) { say(m, 'err', '请填写/选择：' + miss); return; }
      var truth = form.elements['truth'];
      if (truth && !truth.checked) { say(m, 'err', '请先阅读并勾选签署《应聘资料真实性承诺书》，再点「保存」。'); return; }
      var intent = [];
      form.querySelectorAll('input[name=intent]:checked').forEach(function (i) { intent.push(i.value); });
      if (form.dataset.kind === 'product' && !intent.length) {
        say(m, 'err', '请在「意向产品」里至少勾选一个产品。');
        return;
      }
      var article = form.closest('.pitem');
      var pt = article ? (article.querySelector('.pinfo h3') || article.querySelector('.pname')) : null;
      var pname = pt ? pt.textContent : '';
      var payload = {
        kind: form.dataset.kind || 'contact',
        name: name, phone: phone,
        company: val(form, 'company'), channel: val(form, 'channel'),
        post: val(form, 'post'), place: val(form, 'place'),
        msg: val(form, 'msg') || val(form, 'intro'),
        gender: val(form, 'gender'), age: val(form, 'age'), proscons: val(form, 'proscons'),
        intent: intent,
        truth: form.elements['truth'] && form.elements['truth'].checked ? '已签署《应聘资料真实性承诺书》' : '',
        product: pname.trim(), page: location.pathname.split('/').pop() || 'index.html',
        website: hp.value
      };
      if (btn) btn.disabled = true;
      say(m, 'busy', '正在提交，请稍候……');
      var send = function () {
        var leadOpt = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        };
        /* 同源 /api/lead 优先（万小智后台落地后直连原表单与短信）；
           静态站 404 时自动回退到已接通的留言后端，保证线上随时可收件 */
        fetch('/api/lead', leadOpt).then(function (r) {
          if (r.status === 404 || r.status === 405 || r.status === 501) {
            if (TUNNEL_LEAD_URL) return fetch(TUNNEL_LEAD_URL, leadOpt);
            wanwangFallback(payload);
            return { ok: true, status: 202, json: function () { return Promise.resolve({ ok: true, fallback: 'wanwang', wanwang: 'ok' }); } };
          }
          return r;
        }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
          .then(function (r) {
            if (r.status === 200 && r.body.ok) {
              if (r.body.wanwang !== 'ok') wanwangFallback(payload);
              if (payload.kind === 'job') {
                window.jgJobSaved(r.body, payload, files);
                say(m, 'ok', '已保存，回执编号 ' + r.body.id + '；我们会在工作时间与您联系。急事请拨 ' + TEL + '。');
              } else {
                say(m, 'ok', '已收到您的留言并完成留档，我们会在工作时间与您联系。急事请拨 ' + TEL + '。');
              }
              form.reset();
              if (btn) setTimeout(function () { btn.disabled = false; }, 3000);
            } else {
              say(m, 'err', (r.body && r.body.error ? r.body.error : '提交未成功') + '；也可直接致电 ' + TEL + '。');
              if (btn) btn.disabled = false;
            }
          })
          .catch(function () {
            wanwangFallback(payload);
            say(m, 'ok', '已通过备用表单提交，我们会尽快与您联系；若未收到回复，请直接致电 ' + TEL + '。');
            if (btn) btn.disabled = false;
          });
      };
      // 附件（简历 / 身份证 / 学历证明）：逐个上传到 data/resumes/，路径随表单一起留档
      var files = [];
      var names = { resume: 'resume', resume_id: 'idFile', resume_edu: 'eduFile' };
      form.querySelectorAll('input[type=file]').forEach(function (el) {
        var ff = el.files && el.files[0];
        if (ff && names[el.name]) files.push({ key: names[el.name], file: ff });
      });
      var bad = null;
      files.forEach(function (x) {
        if (bad) return;
        if (x.file.size > 6 * 1024 * 1024) bad = '附件超过 6 MB，请压缩后再上传（' + x.file.name + '）。';
        else if (!/\.(pdf|doc|docx|jpg|jpeg|png|webp)$/i.test(x.file.name)) bad = '附件仅支持 PDF / Word / 图片格式（' + x.file.name + '）。';
      });
      if (bad) { say(m, 'err', bad); if (btn) btn.disabled = false; return; }
      var uploadOne = function (x) {
        return new Promise(function (resolve, reject) {
          var fr = new FileReader();
          fr.onload = function () {
            var b64 = String(fr.result || '').split(',')[1] || '';
            var uploadOpt = {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: x.file.name, size: x.file.size, data: b64 })
            };
            fetch('/api/upload', uploadOpt).then(function (r) {
              if (r.status === 404 || r.status === 405 || r.status === 501) return fetch(TUNNEL_LEAD_URL.replace(/\/api\/lead$/, '/api/upload'), uploadOpt);
              return r;
            }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
              .then(function (r) {
                if (r.status === 200 && r.body.ok) { payload[x.key] = r.body.file; resolve(); }
                else reject((r.body && r.body.error) ? r.body.error : '附件上传失败');
              })
              .catch(function () { reject('附件上传失败'); });
          };
          fr.onerror = function () { reject('附件读取失败'); };
          fr.readAsDataURL(x.file);
        });
      };
      if (files.length) {
        say(m, 'busy', '正在上传附件，请稍候……');
        files.reduce(function (chain, x) { return chain.then(function () { return uploadOne(x); }); }, Promise.resolve())
          .then(send)
          .catch(function (why) {
            payload.attachmentError = String(why || '附件上传失败');
            payload.msg = (payload.msg ? payload.msg + '\n' : '') + '附件上传失败：' + payload.attachmentError + '；请客服联系客户补传。';
            send();
          });
        return;
      }
      send();
    });
  });

  // ---- 投递留档：页面回执 + 「我的投递」自助查询（应聘者可见、可回查） ----
  var LEAD_KEY = 'jg-my-leads';
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function fmtTime(v) {
    var d = new Date(v);
    return isNaN(d.getTime()) ? String(v || '') : d.toLocaleString('zh-CN', { hour12: false });
  }
  function getSaved() {
    try { var a = JSON.parse(localStorage.getItem(LEAD_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveLead(rec) {
    var a = getSaved().filter(function (x) { return x && x.id !== rec.id; });
    a.unshift(rec);
    try { localStorage.setItem(LEAD_KEY, JSON.stringify(a.slice(0, 8))); } catch (e) {}
  }
  function stCls(s) { return s === '暂不合适' ? 'st-no' : s === '已邀约面试' ? 'st-go' : (s === '已查阅' ? 'st-read' : 'st-new'); }
  function receiptHtml(d) {
    return '<p class="lr-h"><b>投递已保存</b><span class="lr-k">回执编号</span><span class="lr-id">' + esc(d.id) + '</span><span class="lr-time">' + esc(fmtTime(d.ts)) + '</span></p>'
      + '<dl class="lr-grid">'
      + '<div><dt>意向岗位</dt><dd>' + esc(d.post || '未填写') + '</dd></div>'
      + '<div><dt>期望地点</dt><dd>' + esc(d.place || '未填写') + '</dd></div>'
      + '<div><dt>附件</dt><dd>' + esc(d.attach || '未上传') + '</dd></div>'
      + '<div><dt>当前状态</dt><dd><span class="lr-st ' + stCls(d.status) + '">' + esc(d.status || '已收到') + '</span></dd></div>'
      + '</dl>'
      + '<p class="lr-tip">简历与附件已存入企业招聘台账，我们会在工作时间内回复。请记下编号 —— 凭「手机号 + 投递编号」可在本页「我的投递」随时查看处理进度。</p>';
  }
  function showReceipt(d) {
    var rc = document.getElementById('jobReceipt');
    if (!rc) return;
    rc.innerHTML = receiptHtml(d);
    rc.hidden = false;
    if (rc.scrollIntoView) { try { rc.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }
  }
  function attachText(files) {
    if (!files.length) return '未上传';
    var names = { resume: '简历', idFile: '身份证', eduFile: '学历证明' };
    return files.map(function (x) { return names[x.key]; }).join('、') + '（' + files.length + ' 个）';
  }
  function renderSaved() {
    var box = document.getElementById('myLeadSaved');
    if (!box) return;
    var saved = getSaved();
    if (!saved.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<span class="ms-t">本机保存记录（点击回查）</span>' + saved.map(function (x) {
      return '<button type="button" class="ms-chip" data-id="' + esc(x.id) + '" data-phone="' + esc(x.phone || '') + '">' + esc(x.id) + ' · ' + esc(fmtTime(x.ts)) + '</button>';
    }).join('');
  }
  function sayIn(box, cls, text) { box.innerHTML = '<p class="mylead-msg ' + cls + '">' + esc(text) + '</p>'; }
  document.querySelectorAll('form.js-lookup').forEach(function (f) {
    var list = document.getElementById('myLeadList');
    function lookup(phone, id) {
      if (!list) return;
      phone = String(phone || '').replace(/\D/g, '');
      id = String(id || '').trim();
      if (!/^1[3-9]\d{9}$/.test(phone)) { sayIn(list, 'err', '请填写正确的 11 位手机号。'); return; }
      if (!/^L[a-z0-9]{6,24}$/i.test(id)) { sayIn(list, 'err', '请填写回执编号（L 开头，保存成功后生成）。'); return; }
      sayIn(list, 'busy', '正在查询……');
      fetch('/api/lead-status?phone=' + encodeURIComponent(phone) + '&id=' + encodeURIComponent(id))
        .then(function (r) { return r.json().then(function (j) { return { s: r.status, b: j }; }); })
        .then(function (r) {
          if (r.s === 200 && r.b.ok) {
            var it = r.b.item;
            var fl = [];
            if (it.hasResume) fl.push({ key: 'resume' });
            if (it.hasId) fl.push({ key: 'idFile' });
            if (it.hasEdu) fl.push({ key: 'eduFile' });
            list.innerHTML = '<div class="mylead-card">' + receiptHtml({
              id: it.id, ts: it.ts, status: it.status, post: it.post, place: it.place, attach: attachText(fl)
            }) + '</div>';
            saveLead({ id: it.id, phone: phone, ts: it.ts });
            renderSaved();
          } else {
            sayIn(list, 'err', (r.b && r.b.error) ? r.b.error : '查询未成功，请稍后再试或致电 ' + TEL + '。');
          }
        })
        .catch(function () { sayIn(list, 'err', '网络异常，请稍后再试或致电 ' + TEL + '。'); });
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      lookup(f.elements.phone && f.elements.phone.value, f.elements.id && f.elements.id.value);
    });
    var chips = document.getElementById('myLeadSaved');
    if (chips) chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.ms-chip') : null;
      if (!b) return;
      if (f.elements.phone) f.elements.phone.value = b.getAttribute('data-phone') || '';
      if (f.elements.id) f.elements.id.value = b.getAttribute('data-id') || '';
      lookup(b.getAttribute('data-phone'), b.getAttribute('data-id'));
    });
  });

  // ---- 填表内容本机暂存（防刷新/误关丢失）；点「保存」即正式存入企业招聘台账 ----
  var MEMO_KEY = 'jg-job-memo';
  function readMemo() { try { return JSON.parse(localStorage.getItem(MEMO_KEY) || 'null'); } catch (e) { return null; } }
  function writeMemo(obj) { try { localStorage.setItem(MEMO_KEY, JSON.stringify(obj)); return true; } catch (e) { return false; } }
  function clearMemo() { try { localStorage.removeItem(MEMO_KEY); } catch (e) {} }
  function fmtClock(v) {
    var d = v ? new Date(v) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function memoOf(form) {
    return {
      name: val(form, 'name'), phone: val(form, 'phone'), gender: val(form, 'gender'), age: val(form, 'age'),
      post: val(form, 'post'), place: val(form, 'place'), intro: val(form, 'intro'), proscons: val(form, 'proscons')
    };
  }
  function hasMemo(f) {
    return !!(f && (f.name || f.phone || f.gender || f.age || f.post || f.place || f.intro || f.proscons));
  }
  function fillMemo(form, f, overwrite) {
    if (!f) return;
    Object.keys(f).forEach(function (k) {
      var el = form.elements[k];
      if (el && typeof el.value === 'string' && f[k] != null && (overwrite || !el.value)) el.value = f[k];
    });
  }
  function saveStat(form, text, cls) {
    var st = form.querySelector('.save-st');
    if (!st) return;
    st.textContent = text;
    st.className = 'save-st' + (cls ? ' ' + cls : '');
  }
  function setupMemo(form) {
    var saved = readMemo();
    if (saved && hasMemo(saved.f)) {
      fillMemo(form, saved.f, false);
      saveStat(form, '已恢复 ' + fmtClock(saved.ts) + ' 暂存的内容，可继续填写或点「保存」', 'ok');
      var hint = document.querySelector('.apply-sum .apply-hint');
      if (hint) hint.textContent = '有暂存内容 · 点击继续填写';
    }
    var timer = null;
    function auto() {
      var f = memoOf(form);
      if (!hasMemo(f)) return;
      var ts = new Date().toISOString();
      writeMemo({ ts: ts, f: f });
      saveStat(form, '内容已暂存在本机 ' + fmtClock(ts) + '（点「保存」正式存入招聘台账）', 'ok');
    }
    form.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(auto, 450); });
    form.addEventListener('change', function () { clearTimeout(timer); timer = setTimeout(auto, 450); });
  }
  document.querySelectorAll('form.js-lead[data-kind="job"]').forEach(setupMemo);
  renderSaved();

  // 投递成功后：生成页面回执（写进 #jobReceipt）并记到本机「我的投递」
  window.jgJobSaved = function (res, payload, files) {
    if (!res || !res.id || res.id === 'ignored') return;
    showReceipt({ id: res.id, ts: res.ts || new Date().toISOString(), status: res.status || '已收到', post: payload.post, place: payload.place, attach: attachText(files || []) });
    saveLead({ id: res.id, phone: payload.phone || '', ts: res.ts || new Date().toISOString() });
    clearMemo();
    document.querySelectorAll('.save-st').forEach(function (el) { el.textContent = '已保存，回执编号 ' + res.id + '；如需补充可修改后再次保存'; el.className = 'save-st ok'; });
    renderSaved();
  };
})();

/* 全站英文自动翻译 + 站内搜索：统一由 site.js 引导，19 个页面无需逐个改动 */
(function(){var s=document.createElement('script');s.src='i18n.js';s.defer=true;document.head.appendChild(s);})();

/* ===== 2026-12-29 全站气质升级：滚动进度、回到顶部、克制渐入（零依赖、有降级） ===== */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 顶部滚动进度细线
  var bar = document.createElement('div');
  bar.className = 'jg-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  // 回到顶部按钮
  var top = document.createElement('button');
  top.className = 'jg-top';
  top.type = 'button';
  top.title = '回到顶部';
  top.setAttribute('aria-label', '回到顶部');
  top.textContent = '↑';
  document.body.appendChild(top);
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var h = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.width = Math.min(100, Math.max(0, y / h * 100)) + '%';
      top.classList.toggle('show', y > 560);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // 滚动渐入：只在支持 IntersectionObserver 且未开启减少动画时启用
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-rv');
    var targets = document.querySelectorAll('.rv, .phead > *, .sec-h, .trust-list li');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -3% 0px' });
    targets.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        el.style.transitionDelay = Math.min(i % 5, 4) * 55 + 'ms';
      }
      io.observe(el);
    });
    // 兜底：3 秒后强制显示所有元素，杜绝任何极端情况下的空白（保留后续滚动渐入能力）
    setTimeout(function () {
      targets.forEach(function (el) { el.classList.add('in'); });
    }, 3000);
  }
})();

/* 无障碍跳转主内容（专业站标配，键盘用户 Tab 首个焦点） */
(function () {
  if (document.querySelector('.jg-skip')) return;
  var s = document.createElement('a');
  s.className = 'jg-skip';
  s.href = '#main';
  s.textContent = '跳到主要内容';
  document.body.insertBefore(s, document.body.firstChild);
  var m = document.querySelector('main');
  if (m && !m.id) m.id = 'main';
})();


/* ============================================================
   2026-12-30 深度动效层：参考公司官网气质升级，延伸到手机版
   视差 / 错峰景深浮起 / 触控涟漪；减少动画时完全静默
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var coarse = window.matchMedia && window.matchMedia('(hover: none)').matches;

  // 1) 错峰景深浮起：首页目录卡片、实力带、抬头文字
  var targets = Array.prototype.slice.call(document.querySelectorAll('.dir-top > *, .dir-item, .trust-list li'));
  if (targets.length && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('jg-motion');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var idx = targets.indexOf(el);
        el.style.transitionDelay = Math.min(Math.max(idx, 0) % 6, 5) * 70 + 'ms';
        el.classList.add('jg-in');
        io.unobserve(el);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add('jg-in');
      } else {
        io.observe(el);
      }
    });
    setTimeout(function () {
      targets.forEach(function (el) { el.classList.add('jg-in'); });
    }, 2600);
  }

  // 2) 店招与主张抬头光晕的轻量滚动视差（仅手机窄屏）
  var shopImg = document.querySelector('header.shop .shop-m img');
  var dirTop = document.querySelector('.dir-top');
  var ticking = false;
  function parallax() {
    ticking = false;
    if (window.innerWidth > 860) {
      if (shopImg) shopImg.style.transform = '';
      return;
    }
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (shopImg && y < 420) shopImg.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(1) + 'px,0) scale(1.03)';
    if (dirTop) {
      var r = dirTop.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        dirTop.style.setProperty('--jg-shift', (y * 0.06).toFixed(1) + 'px');
      }
    }
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(parallax);
  }, { passive: true });
  window.addEventListener('resize', parallax, { passive: true });
  parallax();

  // 3) 触控涟漪（仅触屏）
  if (coarse) {
    document.addEventListener('pointerdown', function (e) {
      var el = e.target && e.target.closest && e.target.closest('.dir-item a,.btn,.sbtn,.pbtn,.savebtn,.telbtn,.jg-top');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--tap-x', (e.clientX - r.left) + 'px');
      el.style.setProperty('--tap-y', (e.clientY - r.top) + 'px');
      el.classList.remove('jg-tap');
      void el.offsetWidth;
      el.classList.add('jg-tap');
      setTimeout(function () { el.classList.remove('jg-tap'); }, 560);
    }, { passive: true });
  }
})();

/* 2027-01-01 六套配色切换器：?theme=1..6，默认 2 藏青配奶白 + 琥珀黄 */
(function(){ try{
  var m=location.search.match(/[?&]theme=([1-6])/);
  if(m) document.documentElement.setAttribute('data-theme',m[1]);
}catch(e){} })();

/* 视频加速兜底：主源卡住/失败超过 5 秒自动切本站源，保证始终可播 */
(function(){
  var v=document.getElementById('jgHonorVideo'); if(!v) return;
  var switched=false, stall=null;
  function fallback(){
    if(switched) return; switched=true;
    clearTimeout(stall);
    var src=v.querySelector('source[data-fallback]');
    var url=src&&src.getAttribute('data-fallback');
    if(url){ v.src=url; v.load(); }
  }
  v.addEventListener('error',function(){ var s=v.currentSrc||''; if(s.indexOf('gh-proxy.com')>=0) fallback(); });
  v.addEventListener('stalled',function(){ if((v.currentSrc||'').indexOf('gh-proxy.com')>=0 && !switched){ clearTimeout(stall); stall=setTimeout(fallback,5000); } });
  v.addEventListener('playing',function(){ clearTimeout(stall); });
})();
