/* ===== 全站版权保护：水印 + 禁止复制/下载 ===== */
(function(){
  function isField(el){ return el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName || ''); }
  var wm = document.createElement('div');
  wm.className = 'wm'; wm.setAttribute('aria-hidden','true');
  wm.innerHTML = '<i></i><i></i>';
  document.body.appendChild(wm);
  /* 最顶（店招 + 导航）都不加水印：水印层从顶部导航下缘开始；水印层 z-index 低于导航，吸顶滚动也不叠到导航上 */
  function fitWM(){
    var shop = document.querySelector('header.shop');
    var nav = document.querySelector('nav.nav, #nav');
    var bottom = 0;
    [shop, nav].forEach(function(el){ if (el) bottom = Math.max(bottom, el.offsetTop + el.offsetHeight); });
    wm.style.top = bottom + 'px';
    /* 水印层铺满整页文档高度（否则 absolute 只覆盖首屏），折叠展开/筛选/缩放时自动重算 */
    var h = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    wm.style.height = Math.max(0, h - bottom) + 'px';
    wm.style.bottom = 'auto';
  }
  fitWM();
  window.addEventListener('resize', fitWM);
  window.addEventListener('load', fitWM);
  if (window.ResizeObserver && document.body) { try { new ResizeObserver(fitWM).observe(document.body); } catch (e) {} }

  document.addEventListener('contextmenu', function(e){
    if (e.target && e.target.tagName === 'VIDEO') return;
    e.preventDefault(); return false;
  });
  document.addEventListener('dragstart', function(e){ e.preventDefault(); });
  ['copy','cut','paste'].forEach(function(t){
    document.addEventListener(t, function(e){
      if (isField(e.target)) return;
      e.preventDefault();
      try { if (e.clipboardData && t === 'copy') { e.clipboardData.setData('text/plain', '© 湖北精耕生物工程有限公司 版权所有，未经授权禁止复制转载'); } } catch(err){}
    });
  });
  document.addEventListener('selectstart', function(e){ if (!isField(e.target)) e.preventDefault(); });
  document.addEventListener('keydown', function(e){
    var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (mod && ['s','u','p'].indexOf(k) > -1) { e.preventDefault(); return false; }
    if (mod && ['c','x','a'].indexOf(k) > -1 && !isField(e.target)) { e.preventDefault(); return false; }
    if (e.key === 'F12' || (mod && e.shiftKey && ['i','j','c'].indexOf(k) > -1)) { e.preventDefault(); }
  });
  window.addEventListener('dragover', function(e){ e.preventDefault(); });
  window.addEventListener('drop', function(e){ e.preventDefault(); });
})();
