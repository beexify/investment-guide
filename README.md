# 投資工具互動研究室（Investment Research Lab）

以純原生 **HTML / CSS / JavaScript**（零外部建置與 API 相依）打造的多頁互動動畫投資研究網站，涵蓋 **股票、債券、期貨、選擇權** 與 **跨商品總經沙盒**，支援 **淺色／深色介面** 與 **台股紅漲綠跌／國際制綠漲紅跌** 即時切換。

本專案已接入 **[Knowledge Atlas 統一靜態知識頁框架（`framework/v1`）](https://beexify.github.io/)**，與個人知識圖譜中央首頁及其他知識庫同源連動，共享深／淺色主題同步與最近學習紀錄（採用領域主色 `emerald`）。

- 🔗 **線上互動網站（GitHub Pages）**：[https://beexify.github.io/investment-guide/](https://beexify.github.io/investment-guide/)
- 🏠 **Knowledge Atlas 知識首頁**：[https://beexify.github.io/](https://beexify.github.io/)

---

## 收錄互動頁面

- **首頁：四大資產風險報酬動態光譜** — https://beexify.github.io/investment-guide/
- **第 1 章：股票（五檔委託簿撮合、30 年複利雪球、EPS × 本益比雙擊）** — https://beexify.github.io/investment-guide/topics/stocks/
- **第 2 章：債券（票息現金流、利率蹺蹺板、2Y vs 20Y 存續期間、殖利率曲線）** — https://beexify.github.io/investment-guide/topics/bonds/
- **第 3 章：期貨（每日洗價資金流、保證金水位與斷頭模擬、正逆價差收斂）** — https://beexify.github.io/investment-guide/topics/futures/
- **第 4 章：選擇權（Black-Scholes 損益曲線、60 天時間價值融冰、四大 Greeks 儀表板）** — https://beexify.github.io/investment-guide/topics/options/
- **第 5 章：跨商品比較雷達圖與五大總經事件同步沙盒** — https://beexify.github.io/investment-guide/sandbox/

---

## 專案架構

```text
investment-guide/
├── .nojekyll                      # 停用 Jekyll，確保靜態檔案與 _template 原樣發布
├── AGENTS.md                      # Knowledge Atlas 框架與三層元件規範
├── site.config.js                 # 橋接 shared/topics.js 產出 window.KA_SITE
├── README.md                      # 本說明與未來擴充指南
├── index.html                     # 首頁導覽與風險報酬動態光譜
├── shared/
│   ├── invest.css                 # Tier 3 金融專屬樣式與台股／國際制紅綠變數（橋接 --ka-* Token）
│   ├── topics.js                  # 【擴充核心】全站主題註冊表（Single Source of Truth）
│   ├── prefs.js                   # 橋接 window.KA 主題同步、市場配色條與 HiDPI Canvas 工具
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

---

## 本機預覽

```bash
python3 -m http.server 8765
# 瀏覽器開啟 http://localhost:8765/
```

---

## 如何擴充新主題（3 步驟）

1. **複製範本**：將 `topics/_template/index.html` 複製為 `topics/<new-slug>/index.html`（例如 `topics/etf/index.html`）。
2. **調整頁面設定**：更新頁面 `<title>`、內容與 `<body data-ka-base="../.." data-ka-page="<new-slug>">`。
3. **註冊至 `shared/topics.js`**：在 `INVEST_CATALOG.topics` 中加入該筆物件並設定 `status: 'live'`、`order` 排序權重與 `metrics` 六維分數。首頁卡片、分類篩選、`site.config.js` 導覽選單、上下頁切換與跨商品比較雷達圖都會自動更新；並記得同步更新總站 `beexify/beexify.github.io` 的 `framework/v1/registry.js`。
