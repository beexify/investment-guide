/**
 * Knowledge Atlas Child Site Configuration for Investment Research Lab.
 * Bridges `window.INVEST_CATALOG` (from `shared/topics.js`) into `window.KA_SITE`.
 */
(function () {
  var catalog = window.INVEST_CATALOG;
  var liveTopics = catalog && typeof catalog.getLiveTopics === 'function' ? catalog.getLiveTopics() : [];
  var pages = [{ id: 'home', title: '風險報酬全景總覽', shortTitle: '總覽', path: 'index.html' }].concat(
    liveTopics.map(function (t, idx) {
      var ch = idx + 1;
      return {
        id: t.id,
        title: '第 ' + ch + ' 章：' + t.title,
        shortTitle: ch + '. ' + t.shortTitle,
        path: t.path
      };
    })
  );

  window.KA_SITE = {
    id: 'investment-guide',
    title: 'Investment Research Lab',
    zhTitle: '投資工具互動研究室',
    accent: 'emerald',
    repoUrl: 'https://github.com/beexify/investment-guide',
    navMode: 'dropdown',
    showPager: true,
    pages: pages
  };
})();
