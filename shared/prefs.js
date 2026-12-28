/* ==========================================================================
   投資工具互動研究室 — Knowledge Atlas Bridge for Theme, Market Colors,
   HiDPI Canvas, In-Page Market Bar, and Financial Format Helpers.
   ========================================================================== */
(function (root) {
  'use strict';

  var THEME_KEY = 'ka-theme';
  var MARKET_KEY = 'invest-guide-market';

  var state = {
    theme: 'light',
    market: 'tw'
  };

  function readStorage(key, fallback) {
    try {
      var val = root.localStorage.getItem(key);
      return val || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStorage(key, val) {
    try {
      root.localStorage.setItem(key, val);
    } catch (e) {
      // ignore storage restriction
    }
  }

  function syncThemeFromKA() {
    if (root.KA && typeof root.KA.getTheme === 'function') {
      state.theme = root.KA.getTheme();
      return;
    }
    var attr = typeof document !== 'undefined' ? document.documentElement.dataset.theme : '';
    if (attr === 'dark' || attr === 'light') {
      state.theme = attr;
      return;
    }
    var savedTheme = readStorage(THEME_KEY, '');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      state.theme = savedTheme;
    } else if (root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches) {
      state.theme = 'dark';
    }
  }

  function applyMarketAttribute(dispatch) {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-market', state.market);
    syncMarketBarUI();
    if (dispatch) {
      root.dispatchEvent(new CustomEvent('invest:prefs-change', {
        detail: { theme: state.theme, market: state.market }
      }));
    }
  }

  function syncMarketBarUI() {
    if (typeof document === 'undefined') return;
    var btns = document.querySelectorAll('#invest-market-bar-mount [data-market-opt]');
    for (var i = 0; i < btns.length; i++) {
      var opt = btns[i].getAttribute('data-market-opt');
      var active = opt === state.market;
      btns[i].classList.toggle('is-active', active);
      btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function renderMarketBar() {
    if (typeof document === 'undefined') return;
    var mount = document.getElementById('invest-market-bar-mount');
    if (!mount) return;

    mount.innerHTML =
      '<div class="invest-market-bar" role="region" aria-label="漲跌配色制式切換">' +
        '<div class="ka-container invest-market-bar__inner">' +
          '<div class="invest-market-bar__label">' +
            '<span class="market-swatch" aria-hidden="true">' +
              '<span class="swatch-up"></span>' +
              '<span class="swatch-down"></span>' +
            '</span>' +
            '<span>行情漲跌配色（即時連動全頁圖表與報價）：</span>' +
          '</div>' +
          '<div class="ka-segmented" role="group" aria-label="選擇台股制或國際制配色">' +
            '<button type="button" class="ka-segmented__btn" id="btn-market-tw" data-market-opt="tw">台股制（紅漲綠跌）</button>' +
            '<button type="button" class="ka-segmented__btn" id="btn-market-us" data-market-opt="us">國際制（綠漲紅跌）</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var btns = mount.querySelectorAll('[data-market-opt]');
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          setMarket(btn.getAttribute('data-market-opt'));
        });
      })(btns[i]);
    }
    syncMarketBarUI();
  }

  function init() {
    syncThemeFromKA();
    var savedMarket = readStorage(MARKET_KEY, 'tw');
    state.market = (savedMarket === 'us' || savedMarket === 'tw') ? savedMarket : 'tw';
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-market', state.market);
      if (!document.documentElement.getAttribute('data-theme')) {
        document.documentElement.setAttribute('data-theme', state.theme);
      }
    }
    renderMarketBar();
  }

  function setTheme(theme) {
    if (root.KA && typeof root.KA.setTheme === 'function') {
      state.theme = root.KA.setTheme(theme);
      return state.theme;
    }
    state.theme = theme === 'dark' ? 'dark' : 'light';
    writeStorage(THEME_KEY, state.theme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', state.theme);
    }
    root.dispatchEvent(new CustomEvent('invest:prefs-change', {
      detail: { theme: state.theme, market: state.market }
    }));
    return state.theme;
  }

  function toggleTheme() {
    if (root.KA && typeof root.KA.toggleTheme === 'function') {
      state.theme = root.KA.toggleTheme();
      return state.theme;
    }
    return setTheme(state.theme === 'dark' ? 'light' : 'dark');
  }

  function setMarket(market) {
    state.market = market === 'us' ? 'us' : 'tw';
    writeStorage(MARKET_KEY, state.market);
    applyMarketAttribute(true);
  }

  function toggleMarket() {
    setMarket(state.market === 'tw' ? 'us' : 'tw');
    return state.market;
  }

  function getState() {
    syncThemeFromKA();
    return { theme: state.theme, market: state.market };
  }

  function onChange(cb) {
    if (typeof root.addEventListener !== 'function') return function () {};
    var handler = function (ev) { cb(ev.detail || getState()); };
    root.addEventListener('invest:prefs-change', handler);
    return function () { root.removeEventListener('invest:prefs-change', handler); };
  }

  function getPalette() {
    if (typeof document === 'undefined' || !root.getComputedStyle) {
      return { charts: [] };
    }
    var kaPal = (root.KA && typeof root.KA.getPalette === 'function') ? root.KA.getPalette() : null;
    var s = root.getComputedStyle(document.documentElement);
    var v = function (name) { return s.getPropertyValue(name).trim(); };
    return {
      bg: (kaPal && kaPal.canvas) || v('--ka-canvas'),
      surface: (kaPal && kaPal.surface) || v('--ka-surface'),
      surfaceSubtle: (kaPal && kaPal.recessed) || v('--ka-recessed'),
      surfaceElevated: (kaPal && kaPal.elevated) || v('--ka-elevated'),
      border: (kaPal && kaPal.border) || v('--ka-border'),
      ink: (kaPal && kaPal.ink) || v('--ka-ink'),
      ink2: (kaPal && kaPal.ink2) || v('--ka-ink-2'),
      muted: (kaPal && kaPal.muted) || v('--ka-muted'),
      accent: (kaPal && kaPal.accent) || v('--ka-accent'),
      accentSoft: (kaPal && kaPal.accentSoft) || v('--ka-accent-soft'),
      accentFg: (kaPal && kaPal.accentFg) || v('--ka-accent-fg'),
      okFg: (kaPal && kaPal.okFg) || v('--ka-ok-fg'),
      warnFg: (kaPal && kaPal.warnFg) || v('--ka-warn-fg'),
      dangerFg: (kaPal && kaPal.dangerFg) || v('--ka-danger-fg'),
      infoFg: (kaPal && kaPal.infoFg) || v('--ka-info-fg'),
      gold: v('--gold') || (kaPal && kaPal.warn) || v('--ka-warn'),
      goldSoft: v('--gold-soft') || (kaPal && kaPal.warnSoft) || v('--ka-warn-soft'),
      up: v('--up') || v('--tw-up') || (kaPal && kaPal.danger) || v('--ka-danger'),
      upSoft: v('--up-soft') || v('--tw-up-soft') || (kaPal && kaPal.dangerSoft) || v('--ka-danger-soft'),
      upFg: v('--up-fg') || (kaPal && kaPal.dangerFg) || v('--ka-danger-fg'),
      down: v('--down') || v('--tw-down') || (kaPal && kaPal.ok) || v('--ka-ok'),
      downSoft: v('--down-soft') || v('--tw-down-soft') || (kaPal && kaPal.okSoft) || v('--ka-ok-soft'),
      downFg: v('--down-fg') || (kaPal && kaPal.okFg) || v('--ka-ok-fg'),
      grid: v('--chart-grid') || (kaPal && kaPal.gridLine) || v('--ka-grid-line'),
      axis: v('--chart-axis') || (kaPal && kaPal.gridAxis) || v('--ka-grid-axis'),
      warn: (kaPal && kaPal.warn) || v('--ka-warn'),
      danger: (kaPal && kaPal.danger) || v('--ka-danger'),
      dangerSoft: (kaPal && kaPal.dangerSoft) || v('--ka-danger-soft'),
      info: (kaPal && kaPal.info) || v('--ka-info'),
      infoSoft: (kaPal && kaPal.infoSoft) || v('--ka-info-soft'),
      charts: (kaPal && Array.isArray(kaPal.charts) && kaPal.charts.length)
        ? kaPal.charts
        : [
            v('--ka-chart-1'),
            v('--ka-chart-2'),
            v('--ka-chart-3'),
            v('--ka-chart-4'),
            v('--ka-chart-5'),
            v('--ka-chart-6')
          ]
    };
  }

  function setupHiDPICanvas(canvas, cssHeight) {
    if (root.KA && typeof root.KA.setupHiDPICanvas === 'function') {
      return root.KA.setupHiDPICanvas(canvas, cssHeight);
    }
    if (!canvas) return null;
    var parent = canvas.parentElement;
    var width = (parent && parent.clientWidth) ? parent.clientWidth : (canvas.clientWidth || 640);
    if (width < 200) width = 320;
    var height = cssHeight || 320;
    var dpr = Math.min(root.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: width, height: height, dpr: dpr };
  }

  function fmtNum(n, decimals) {
    if (!isFinite(n)) return '—';
    var d = typeof decimals === 'number' ? decimals : 0;
    return Number(n).toLocaleString('en-US', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function fmtMoney(n, currency) {
    if (!isFinite(n)) return '—';
    var prefix = currency === 'USD' ? 'US$' : (currency === 'NONE' ? '' : 'NT$');
    var absVal = Math.abs(n);
    var decimals = currency === 'USD' && absVal < 1000 ? 2 : 0;
    var numStr = fmtNum(absVal, decimals);
    var isZero = Number(numStr.replace(/,/g, '')) === 0;
    var sign = (!isZero && n < 0) ? '-' : '';
    return sign + prefix + numStr;
  }

  function fmtSignedMoney(n, currency) {
    if (!isFinite(n)) return '—';
    var prefix = currency === 'USD' ? 'US$' : (currency === 'NONE' ? '' : 'NT$');
    var absVal = Math.abs(n);
    var decimals = currency === 'USD' && absVal < 1000 ? 2 : 0;
    var numStr = fmtNum(absVal, decimals);
    var isZero = Number(numStr.replace(/,/g, '')) === 0;
    var sign = isZero ? '' : (n > 0 ? '+' : '-');
    return sign + prefix + numStr;
  }

  function fmtPct(n, decimals) {
    if (!isFinite(n)) return '—';
    var d = typeof decimals === 'number' ? decimals : 1;
    var absStr = Math.abs(n).toFixed(d);
    var isZero = Number(absStr) === 0;
    var sign = isZero ? '' : (n > 0 ? '+' : '-');
    return sign + absStr + '%';
  }

  function prefersReducedMotion() {
    return Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // Listen to Knowledge Atlas theme switches so all financial canvases repaint immediately
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('ka:themechange', function (ev) {
      state.theme = (ev && ev.detail && ev.detail.theme) || (root.KA && root.KA.getTheme()) || 'light';
      root.dispatchEvent(new CustomEvent('invest:prefs-change', {
        detail: { theme: state.theme, market: state.market }
      }));
    });
  }

  init();
  if (typeof document !== 'undefined' && document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMarketBar);
  }

  root.InvestPrefs = {
    init: init,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    setMarket: setMarket,
    toggleMarket: toggleMarket,
    getState: getState,
    onChange: onChange,
    getPalette: getPalette,
    setupHiDPICanvas: setupHiDPICanvas,
    fmtNum: fmtNum,
    fmtMoney: fmtMoney,
    fmtSignedMoney: fmtSignedMoney,
    fmtPct: fmtPct,
    prefersReducedMotion: prefersReducedMotion
  };
})(typeof window !== 'undefined' ? window : globalThis);
