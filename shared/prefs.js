/* ==========================================================================
   投資工具互動研究室 — Theme, Market Colors, HiDPI Canvas & Format Helpers
   ========================================================================== */
(function (root) {
  'use strict';

  var THEME_KEY = 'invest-guide-theme';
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

  function applyAttributes(dispatch) {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-market', state.market);
    if (dispatch) {
      root.dispatchEvent(new CustomEvent('invest:prefs-change', {
        detail: { theme: state.theme, market: state.market }
      }));
    }
  }

  function init() {
    var savedTheme = readStorage(THEME_KEY, '');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      state.theme = savedTheme;
    } else if (root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches) {
      state.theme = 'dark';
    }
    var savedMarket = readStorage(MARKET_KEY, 'tw');
    state.market = (savedMarket === 'us' || savedMarket === 'tw') ? savedMarket : 'tw';
    applyAttributes(false);
  }

  function setTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    writeStorage(THEME_KEY, state.theme);
    applyAttributes(true);
  }

  function toggleTheme() {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
    return state.theme;
  }

  function setMarket(market) {
    state.market = market === 'us' ? 'us' : 'tw';
    writeStorage(MARKET_KEY, state.market);
    applyAttributes(true);
  }

  function toggleMarket() {
    setMarket(state.market === 'tw' ? 'us' : 'tw');
    return state.market;
  }

  function getState() {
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
      return {
        bg: '#F7F5F0', surface: '#FFFDF9', surfaceSubtle: '#EFECE4',
        border: '#E3DDD3', ink: '#16191D', ink2: '#4B525C', muted: '#6E7681',
        accent: '#0F5C4D', gold: '#B47B2B',
        up: '#C93B3B', upSoft: 'rgba(201,59,59,0.12)',
        down: '#1B7F5C', downSoft: 'rgba(27,127,92,0.12)',
        grid: 'rgba(22,25,29,0.08)', axis: 'rgba(22,25,29,0.26)',
        warn: '#B86E14', danger: '#C93B3B'
      };
    }
    var s = root.getComputedStyle(document.documentElement);
    var v = function (name, fb) { return s.getPropertyValue(name).trim() || fb; };
    return {
      bg: v('--bg', '#F7F5F0'),
      surface: v('--surface', '#FFFDF9'),
      surfaceSubtle: v('--surface-subtle', '#EFECE4'),
      surfaceElevated: v('--surface-elevated', '#FFFFFF'),
      border: v('--border', '#E3DDD3'),
      ink: v('--ink', '#16191D'),
      ink2: v('--ink-2', '#4B525C'),
      muted: v('--muted', '#6E7681'),
      accent: v('--accent', '#0F5C4D'),
      accentSoft: v('--accent-soft', 'rgba(15,92,77,0.1)'),
      gold: v('--gold', '#B47B2B'),
      goldSoft: v('--gold-soft', 'rgba(180,123,43,0.12)'),
      up: v('--up', '#C93B3B'),
      upSoft: v('--up-soft', 'rgba(201,59,59,0.12)'),
      down: v('--down', '#1B7F5C'),
      downSoft: v('--down-soft', 'rgba(27,127,92,0.12)'),
      grid: v('--chart-grid', 'rgba(22,25,29,0.08)'),
      axis: v('--chart-axis', 'rgba(22,25,29,0.26)'),
      warn: v('--warn', '#B86E14'),
      danger: v('--danger', '#C93B3B')
    };
  }

  function setupHiDPICanvas(canvas, cssHeight) {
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
    var sign = n < 0 ? '-' : '';
    var decimals = currency === 'USD' && Math.abs(n) < 1000 ? 2 : 0;
    return sign + prefix + fmtNum(Math.abs(n), decimals);
  }

  function fmtSignedMoney(n, currency) {
    if (!isFinite(n)) return '—';
    var prefix = currency === 'USD' ? 'US$' : (currency === 'NONE' ? '' : 'NT$');
    var sign = n > 0 ? '+' : (n < 0 ? '-' : '');
    var decimals = currency === 'USD' && Math.abs(n) < 1000 ? 2 : 0;
    return sign + prefix + fmtNum(Math.abs(n), decimals);
  }

  function fmtPct(n, decimals) {
    if (!isFinite(n)) return '—';
    var d = typeof decimals === 'number' ? decimals : 1;
    var sign = n > 0 ? '+' : (n < 0 ? '-' : '');
    return sign + Math.abs(n).toFixed(d) + '%';
  }

  function prefersReducedMotion() {
    return Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  init();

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
