/* ==========================================================================
   投資工具互動研究室 — Scalable Navigation, Theme/Market Toggles & Pager
   ========================================================================== */
(function (root) {
  'use strict';

  function resolveHref(basePath, targetPath) {
    var prefix = (!basePath || basePath === '.') ? './' : (basePath.replace(/\/+$/, '') + '/');
    return prefix + targetPath;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updateToggleLabels() {
    if (!root.InvestPrefs) return;
    var st = root.InvestPrefs.getState();
    var marketLabel = st.market === 'tw' ? '台股紅漲綠跌' : '國際綠漲紅跌';
    var themeLabel = st.theme === 'dark' ? '切換淺色' : '切換深色';

    var marketBtns = document.querySelectorAll('[data-role="market-toggle"]');
    for (var i = 0; i < marketBtns.length; i++) {
      var lbl = marketBtns[i].querySelector('.pref-label');
      if (lbl) lbl.textContent = marketLabel;
    }

    var themeBtns = document.querySelectorAll('[data-role="theme-toggle"]');
    for (var j = 0; j < themeBtns.length; j++) {
      themeBtns[j].textContent = themeLabel;
    }
  }

  function buildToggleButtonsHTML(isMobile) {
    var cls = isMobile ? 'pref-btn' : 'pref-btn pref-btn-desktop';
    return (
      '<button type="button" class="' + cls + '" data-role="market-toggle" title="切換台股紅漲綠跌 / 國際綠漲紅跌">' +
        '<span class="market-swatch" aria-hidden="true"><span class="swatch-up"></span><span class="swatch-down"></span></span>' +
        '<span class="pref-label">台股紅漲綠跌</span>' +
      '</button>' +
      '<button type="button" class="' + cls + '" data-role="theme-toggle" title="切換淺色 / 深色介面">切換深色</button>'
    );
  }

  function bindToggleEvents(container) {
    if (!container || !root.InvestPrefs) return;
    var marketBtns = container.querySelectorAll('[data-role="market-toggle"]');
    for (var i = 0; i < marketBtns.length; i++) {
      marketBtns[i].addEventListener('click', function () {
        root.InvestPrefs.toggleMarket();
        updateToggleLabels();
      });
    }
    var themeBtns = container.querySelectorAll('[data-role="theme-toggle"]');
    for (var j = 0; j < themeBtns.length; j++) {
      themeBtns[j].addEventListener('click', function () {
        root.InvestPrefs.toggleTheme();
        updateToggleLabels();
      });
    }
  }

  function init(opts) {
    var activeId = (opts && opts.activeId) || 'home';
    var basePath = (opts && opts.basePath) || '.';
    var catalog = root.INVEST_CATALOG;
    if (!catalog) return;

    var liveTopics = catalog.getLiveTopics();
    var navMount = document.getElementById('site-nav-mount');

    if (navMount) {
      var homeClass = 'site-nav-link' + (activeId === 'home' ? ' active' : '');
      var navItemsHtml = '<a class="' + homeClass + '" href="' + resolveHref(basePath, 'index.html') + '">首頁總覽</a>';

      // Scalable nav: render inline up to 6 live topics; fold extras into dropdown
      var inlineLimit = 6;
      var inlineTopics = liveTopics.slice(0, inlineLimit);
      var extraTopics = liveTopics.slice(inlineLimit);

      inlineTopics.forEach(function (t) {
        var cls = 'site-nav-link' + (t.id === activeId ? ' active' : '');
        navItemsHtml += '<a class="' + cls + '" href="' + resolveHref(basePath, t.path) + '">' + esc(t.shortTitle) + '</a>';
      });

      if (extraTopics.length > 0) {
        var extraActive = extraTopics.some(function (t) { return t.id === activeId; });
        var dropLinks = extraTopics.map(function (t) {
          var cls = 'site-nav-link' + (t.id === activeId ? ' active' : '');
          return '<a class="' + cls + '" href="' + resolveHref(basePath, t.path) + '">' + esc(t.title) + '</a>';
        }).join('');
        navItemsHtml +=
          '<div class="nav-dropdown" id="nav-more-dropdown">' +
            '<button type="button" class="nav-dropdown-btn' + (extraActive ? ' active' : '') + '" aria-expanded="false">更多主題 ▾</button>' +
            '<div class="nav-dropdown-menu">' + dropLinks + '</div>' +
          '</div>';
      }

      var mobileLinksHtml = '<a class="' + homeClass + '" href="' + resolveHref(basePath, 'index.html') + '">首頁總覽</a>' +
        liveTopics.map(function (t) {
          var cls = 'site-nav-link' + (t.id === activeId ? ' active' : '');
          return '<a class="' + cls + '" href="' + resolveHref(basePath, t.path) + '">' + esc(t.title) + '</a>';
        }).join('');

      navMount.innerHTML =
        '<header class="site-header">' +
          '<div class="site-nav-inner">' +
            '<a class="site-brand" href="' + resolveHref(basePath, 'index.html') + '">' +
              '<span class="brand-mark" aria-hidden="true">IV</span>' +
              '<span>' + esc(catalog.siteTitle) + '</span>' +
            '</a>' +
            '<nav class="site-nav-links" aria-label="主導覽">' + navItemsHtml + '</nav>' +
            '<div class="nav-actions">' +
              buildToggleButtonsHTML(false) +
              '<button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="開啟選單" aria-expanded="false">☰</button>' +
            '</div>' +
          '</div>' +
          '<div class="mobile-drawer" id="mobile-nav-drawer">' +
            '<div class="mobile-drawer-links">' + mobileLinksHtml + '</div>' +
            '<div class="mobile-drawer-actions">' + buildToggleButtonsHTML(true) + '</div>' +
          '</div>' +
        '</header>';

      bindToggleEvents(navMount);

      var mobileBtn = document.getElementById('mobile-menu-toggle');
      var mobileDrawer = document.getElementById('mobile-nav-drawer');
      if (mobileBtn && mobileDrawer) {
        mobileBtn.addEventListener('click', function () {
          var isOpen = mobileDrawer.classList.toggle('open');
          mobileBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          mobileBtn.textContent = isOpen ? '✕' : '☰';
        });
      }

      var dropdown = document.getElementById('nav-more-dropdown');
      if (dropdown) {
        var dropBtn = dropdown.querySelector('.nav-dropdown-btn');
        dropBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          var opened = dropdown.classList.toggle('open');
          dropBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
        });
        document.addEventListener('click', function () {
          dropdown.classList.remove('open');
          dropBtn.setAttribute('aria-expanded', 'false');
        });
      }
    }

    // Prev / Next Pager Mount
    var pagerMount = document.getElementById('site-pager-mount');
    if (pagerMount && activeId !== 'home') {
      var idx = -1;
      for (var k = 0; k < liveTopics.length; k++) {
        if (liveTopics[k].id === activeId) { idx = k; break; }
      }
      if (idx !== -1) {
        var prev = idx > 0 ? liveTopics[idx - 1] : null;
        var next = idx < liveTopics.length - 1 ? liveTopics[idx + 1] : null;
        var prevHtml = prev
          ? '<a class="pager-card" href="' + resolveHref(basePath, prev.path) + '"><span class="pager-dir">← 上一篇</span><span class="pager-title">' + esc(prev.shortTitle) + '・' + esc(prev.enTitle) + '</span></a>'
          : '<a class="pager-card" href="' + resolveHref(basePath, 'index.html') + '"><span class="pager-dir">← 起始頁</span><span class="pager-title">首頁：風險報酬全景圖</span></a>';
        var homeCardHtml = '<a class="pager-card center" href="' + resolveHref(basePath, 'index.html') + '"><span class="pager-dir">回到目錄</span><span class="pager-title">全站主題總覽</span></a>';
        var nextHtml = next
          ? '<a class="pager-card right" href="' + resolveHref(basePath, next.path) + '"><span class="pager-dir">下一篇 →</span><span class="pager-title">' + esc(next.shortTitle) + '・' + esc(next.enTitle) + '</span></a>'
          : '<a class="pager-card right" href="' + resolveHref(basePath, 'index.html') + '"><span class="pager-dir">完成導覽 →</span><span class="pager-title">回到首頁探索更多</span></a>';

        pagerMount.innerHTML =
          '<section class="site-pager"><div class="container"><div class="pager-grid">' +
            prevHtml + homeCardHtml + nextHtml +
          '</div></div></section>';
      }
    }

    // Footer Mount
    var footerMount = document.getElementById('site-footer-mount');
    if (footerMount) {
      footerMount.innerHTML =
        '<footer class="site-footer">' +
          '<div class="container footer-inner">' +
            '<div><strong>' + esc(catalog.siteTitle) + '</strong> — 純前端金融數學模擬與視覺化研究網站</div>' +
            '<div>本站所有模擬與試算僅供投資原理教學與研究參考，不構成任何投資建議或買賣依據。</div>' +
          '</div>' +
        '</footer>';
    }

    updateToggleLabels();
    if (root.InvestPrefs) {
      root.InvestPrefs.onChange(updateToggleLabels);
    }
  }

  root.InvestNav = {
    init: init,
    resolveHref: resolveHref
  };
})(typeof window !== 'undefined' ? window : globalThis);
