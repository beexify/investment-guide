# AGENTS.md — Investment Research Lab 局部設定

- **主色與導覽**：`data-ka-accent="emerald"`；首頁地圖、導覽／上下頁與比較沙盒雷達圖由 [`shared/topics.js`](./shared/topics.js) → [`site.config.js`](./site.config.js) 驅動。
- **頁面與註冊**：複製 [`topics/_template/index.html`](./topics/_template/index.html) 至 `topics/<slug>/index.html`（必載 `../../shared/invest.css`、`../../shared/topics.js`、`../../site.config.js`、`../../shared/prefs.js`，視需要載入 `../../shared/finance-math.js`，設 `data-ka-base="../.."` 與 `data-ka-page="<slug>"`）；於 [`shared/topics.js`](./shared/topics.js) 設為 `status: 'live'` 並補齊 `metrics` 六維分數。
- **Tier 3 金融橋接**：金融樣式置於 [`shared/invest.css`](./shared/invest.css) 及主題內嵌樣式；`--gold` / `--tw-up` / `--tw-down` / `--chart-grid` / `--chart-axis` 一律於 `shared/invest.css` 橋接至 `--ka-*`；JS 繪圖必讀 `InvestPrefs.getPalette()`，且 [`shared/prefs.js`](./shared/prefs.js) 與內嵌腳本禁止寫硬編碼 hex/`rgba` 備援色。
- **市場配色切換位置**：台股紅漲綠跌／國際制綠漲紅跌切換一律置於頁面內文 `#invest-market-bar-mount` 控制列（不放 Header）。
