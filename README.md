# 投資工具互動研究室（Interactive Investment Research Guide）

以純原生 **HTML / CSS / JavaScript**（零外部建置與 API 相依）打造的多頁互動動畫投資研究網站，涵蓋 **股票、債券、期貨、選擇權** 與 **跨商品總經沙盒**，支援 **淺色／深色介面** 與 **台股紅漲綠跌／國際綠漲紅跌** 即時切換。

## 線上互動網站（GitHub Pages）

- **首頁：四大資產風險報酬動態光譜** — https://beexify.github.io/investment-guide/
- **主題 01：股票（訂單簿撮合、30 年複利雪球、EPS × 本益比雙擊）** — https://beexify.github.io/investment-guide/topics/stocks/
- **主題 02：債券（票息現金流、利率蹺蹺板、2Y vs 20Y 存續期間、殖利率曲線）** — https://beexify.github.io/investment-guide/topics/bonds/
- **主題 03：期貨（每日洗價資金流、保證金水位與斷頭模擬、正逆價差收斂）** — https://beexify.github.io/investment-guide/topics/futures/
- **主題 04：選擇權（Black-Scholes 曲面、60 天時間價值融冰、四大 Greeks 儀表板）** — https://beexify.github.io/investment-guide/topics/options/
- **跨商品實戰：比較雷達圖與五大總經事件同步沙盒** — https://beexify.github.io/investment-guide/sandbox/

## 專案架構與目錄說明

```text
investment-guide/
├── .nojekyll                      # 停用 Jekyll，確保靜態檔案與 _template 原樣發佈
├── README.md                      # 本說明與未來擴充指南
├── index.html                     # 首頁導覽與風險報酬動態光譜
├── shared/
│   ├── theme.css                  # 全站視覺系統與台美紅綠變數
│   ├── topics.js                  # 【擴充核心】全站主題註冊表（Single Source of Truth）
│   ├── prefs.js                   # 主題／紅綠配色持久化與 HiDPI Canvas 工具
│   ├── nav.js                     # 自動生成導覽列（超過 6 個主題自動收納下拉選單）與上下頁切換
│   └── finance-math.js            # 純 JS 金融數學引擎（複利、保證金、Black-Scholes、債券定價、總經模擬）
├── topics/
│   ├── stocks/index.html          # 股票互動頁
│   ├── bonds/index.html           # 債券互動頁
│   ├── futures/index.html         # 期貨互動頁
│   ├── options/index.html         # 選擇權互動頁
│   └── _template/index.html       # 未來新增主題可直接複製的標準範本
└── sandbox/
    └── index.html                 # 跨商品雷達比較與總經實戰沙盒
```

## 本地預覽與數學單元測試

```bash
# 啟動本地靜態伺服器
python3 -m http.server 8765
# 瀏覽器開啟 http://localhost:8765/
```

## 如何擴充新主題（3 步驟）

1. **複製範本**：將 `topics/_template/index.html` 複製為 `topics/<new-slug>/index.html`（例如 `topics/etf/index.html`）。
2. **調整頁面設定**：更新頁面 `<title>`、內容，並將底部腳本中的 `InvestNav.init({ activeId: '<new-slug>', basePath: '../..' })` 改為新的 ID。
3. **註冊至 `shared/topics.js`**：在 `INVEST_CATALOG.topics` 中加入該筆物件並設定 `status: 'live'`、`order` 排序權重與 `metrics` 六維分數（若該 ID 原為 `planned` 預告項目，直接將 `status` 改為 `'live'` 即可）。首頁卡片、分類篩選、導覽列、上下頁切換與跨商品雷達圖會全面自動更新。
