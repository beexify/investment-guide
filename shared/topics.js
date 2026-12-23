/* ==========================================================================
   投資工具互動研究室 — Single Source of Truth Topic Registry
   新增主題時只需：
   1. 複製 topics/_template/index.html 至 topics/<new-slug>/index.html
   2. 於下方 topics 陣列新增一筆物件（設定 status: 'live'、order、category 與 metrics 六維分數），全站自動連動
   ========================================================================== */
(function (root) {
  'use strict';

  var INVEST_CATALOG = {
    siteTitle: '投資工具互動研究室',
    siteSubtitle: '從現貨複利、債券利率蹺蹺板到期貨槓桿與選擇權 Greeks',
    categories: [
      { id: 'all', label: '全部主題' },
      { id: 'core', label: '現貨與固定收益' },
      { id: 'derivatives', label: '槓桿與衍生性商品' },
      { id: 'lab', label: '跨商品實戰' }
    ],
    topics: [
      {
        id: 'stocks',
        slug: 'stocks',
        order: 10,
        category: 'core',
        status: 'live',
        shortTitle: '股票',
        title: '股票（Stocks & ETF）',
        enTitle: 'Equities',
        subtitle: '企業所有權、五檔委託簿撮合、複利雪球與估值天平',
        summary: '從五檔委託簿與 K 線生成動畫入門，實測 30 年複利與通膨對比，再拆解 EPS × 本益比雙擊效應。',
        path: 'topics/stocks/index.html',
        examples: {
          tw: '台積電 (2330) / 元大台灣50 (0050)',
          us: 'Apple (AAPL) / S&P 500 (SPY)'
        },
        riskLevel: 3,
        returnLevel: 4,
        leverageLabel: '1x（融資約 2.5x）',
        horizon: '中長期（3–30 年）',
        curveKind: 'linear',
        tags: ['股利再投入', 'EPS 估值', '無到期日'],
        metrics: {
          returnPotential: 4,
          riskControl: 3,
          leverage: 1,
          capitalAccess: 5,
          timeDecaySafety: 5,
          beginnerFriendly: 5
        }
      },
      {
        id: 'bonds',
        slug: 'bonds',
        order: 20,
        category: 'core',
        status: 'live',
        shortTitle: '債券',
        title: '債券（Bonds）',
        enTitle: 'Fixed Income',
        subtitle: '票息現金流、利率蹺蹺板、存續期間與殖利率曲線',
        summary: '用物理蹺蹺板理解「利率升、債價跌」，並實測 2 年短債與 20 年長債對降息循環的敏感度差異。',
        path: 'topics/bonds/index.html',
        examples: {
          tw: '元大美債20年 (00679B) / 金融債',
          us: 'US 10Y Treasury / iShares TLT'
        },
        riskLevel: 2,
        returnLevel: 2,
        leverageLabel: '1x（固定收益）',
        horizon: '中長期配息／資產配置',
        curveKind: 'bond',
        tags: ['利率反向', '存續期間', '倒掛訊號'],
        metrics: {
          returnPotential: 2,
          riskControl: 5,
          leverage: 1,
          capitalAccess: 4,
          timeDecaySafety: 5,
          beginnerFriendly: 4
        }
      },
      {
        id: 'futures',
        slug: 'futures',
        order: 30,
        category: 'derivatives',
        status: 'live',
        shortTitle: '期貨',
        title: '期貨（Futures）',
        enTitle: 'Futures',
        subtitle: '雙向交易、每日洗價結算、保證金槓桿與正逆價差收斂',
        summary: '透視結算所每日洗價現金流，模擬急殺閃崩時的風險指標警示與斷頭強制平倉，並觀察期現貨結算收斂。',
        path: 'topics/futures/index.html',
        examples: {
          tw: '微台指 (TMF) / 小台指 (MTX) / 大台指 (TX)',
          us: '微型標普500 (MES) / 微型那斯達克 (MNQ)'
        },
        riskLevel: 5,
        returnLevel: 5,
        leverageLabel: '5x – 20x 高槓桿',
        horizon: '短線交易／避險',
        curveKind: 'leveraged',
        tags: ['每日洗價', '追繳與斷頭', '正逆價差'],
        metrics: {
          returnPotential: 5,
          riskControl: 1,
          leverage: 5,
          capitalAccess: 3,
          timeDecaySafety: 4,
          beginnerFriendly: 2
        }
      },
      {
        id: 'options',
        slug: 'options',
        order: 40,
        category: 'derivatives',
        status: 'live',
        shortTitle: '選擇權',
        title: '選擇權（Options）',
        enTitle: 'Options',
        subtitle: '非線性損益、組合策略、時間價值蒸發與 Greeks',
        summary: '播放 60 天至結算日「時間價值融冰」動畫，切換買賣權與價差策略，並用 Black-Scholes 即時解讀四大 Greeks。',
        path: 'topics/options/index.html',
        examples: {
          tw: '台指選擇權（TXO，每點 NT$50）',
          us: 'SPY / AAPL 選擇權（100 股/口）'
        },
        riskLevel: 4,
        returnLevel: 5,
        leverageLabel: '非線性彈性槓桿',
        horizon: '波段事件／策略組合',
        curveKind: 'convex',
        tags: ['非對稱損益', 'Theta 耗損', '波動率 IV'],
        metrics: {
          returnPotential: 5,
          riskControl: 4,
          leverage: 4,
          capitalAccess: 4,
          timeDecaySafety: 1,
          beginnerFriendly: 2
        }
      },
      {
        id: 'sandbox',
        slug: 'sandbox',
        order: 90,
        category: 'lab',
        status: 'live',
        shortTitle: '比較沙盒',
        title: '跨商品比較與總經事件沙盒',
        enTitle: 'Macro Sandbox',
        subtitle: '六維雷達比較、五大總經劇本同步賽道與適性檢核',
        summary: '將相同本金同時投入股票、期貨、選擇權與長債，在牛市、暴力升息、閃崩、橫盤與降息劇本中同場競技。',
        path: 'sandbox/index.html',
        examples: {
          tw: 'NT$300,000 四資產同期實戰比較',
          us: 'US$10,000 四資產同期實戰比較'
        },
        riskLevel: 3,
        returnLevel: 4,
        leverageLabel: '跨工具對比',
        horizon: '資產配置決策',
        curveKind: 'multi',
        tags: ['雷達圖', '總經情境', '工具適性'],
        metrics: {
          returnPotential: 4,
          riskControl: 4,
          leverage: 3,
          capitalAccess: 4,
          timeDecaySafety: 4,
          beginnerFriendly: 5
        }
      },
      {
        id: 'etf',
        slug: 'etf',
        order: 15,
        category: 'core',
        status: 'planned',
        shortTitle: 'ETF 專題',
        title: 'ETF 指數投資與資產配置',
        enTitle: 'ETFs & Indexing',
        subtitle: '市值加權、高股息迷思、內扣費用與再平衡機制',
        summary: '未來擴充預告：比較市值型與主題型 ETF 的長期追蹤誤差與再平衡效果。',
        path: 'topics/etf/index.html',
        examples: { tw: '0050 / 006208 / 00878', us: 'VOO / VTI / QQQ' },
        riskLevel: 3,
        returnLevel: 4,
        leverageLabel: '1x 分散籃子',
        horizon: '長期核心配置',
        curveKind: 'linear',
        tags: ['規劃中擴充主題']
      },
      {
        id: 'forex',
        slug: 'forex',
        order: 50,
        category: 'derivatives',
        status: 'planned',
        shortTitle: '外匯匯率',
        title: '外匯與利差交易',
        enTitle: 'FX & Carry',
        subtitle: '匯率形成、美台利差與跨國投資匯兌避險',
        summary: '未來擴充預告：動畫拆解美元／台幣與日圓套息交易對海外投資報酬的影響。',
        path: 'topics/forex/index.html',
        examples: { tw: 'USD/TWD 換匯時機', us: 'DXY 美元指數 / USD/JPY' },
        riskLevel: 3,
        returnLevel: 3,
        leverageLabel: '現貨 1x – 保證金槓桿',
        horizon: '總經循環／避險',
        curveKind: 'bond',
        tags: ['規劃中擴充主題']
      },
      {
        id: 'commodities',
        slug: 'commodities',
        order: 60,
        category: 'core',
        status: 'planned',
        shortTitle: '黃金原物料',
        title: '黃金與原物料',
        enTitle: 'Commodities',
        subtitle: '實質利率與金價關係、通膨避險與原油供需循環',
        summary: '未來擴充預告：觀察實質殖利率變動如何牽動黃金與能源價格走勢。',
        path: 'topics/commodities/index.html',
        examples: { tw: '黃金存摺 / 期元大S&P黃金', us: 'GLD / GC 黃金期貨' },
        riskLevel: 3,
        returnLevel: 3,
        leverageLabel: '1x / 期貨槓桿',
        horizon: '抗通膨衛星配置',
        curveKind: 'linear',
        tags: ['規劃中擴充主題']
      }
    ]
  };

  INVEST_CATALOG.getLiveTopics = function () {
    return INVEST_CATALOG.topics
      .filter(function (t) { return t.status === 'live'; })
      .sort(function (a, b) { return a.order - b.order; });
  };

  INVEST_CATALOG.getPlannedTopics = function () {
    return INVEST_CATALOG.topics
      .filter(function (t) { return t.status === 'planned'; })
      .sort(function (a, b) { return a.order - b.order; });
  };

  INVEST_CATALOG.getById = function (id) {
    for (var i = 0; i < INVEST_CATALOG.topics.length; i++) {
      if (INVEST_CATALOG.topics[i].id === id) return INVEST_CATALOG.topics[i];
    }
    return null;
  };

  root.INVEST_CATALOG = INVEST_CATALOG;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = INVEST_CATALOG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
