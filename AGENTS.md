# AGENTS.md — Investment Research Lab 開發規範

本 Repo 屬 **Knowledge Atlas（`framework/v1`）** 成員知識庫；全站共通規則（純靜態、統一外殼、Tier 1/2/3、嚴禁硬編碼色碼與 `validate.mjs`／`preview.mjs` 驗證）一律遵循總站 `beexify.github.io/AGENTS.md` 與 `knowledge-atlas-framework` Skill，動手前必先查閱總站 `beexify.github.io/DESIGN.md` 與 `beexify.github.io/framework/v1/COMPONENTS.md`。

## 本 Repo 專屬設定

- **主色與導覽**：`data-ka-accent="emerald"`；首頁地圖、導覽／上下頁與比較沙盒雷達圖由 [`shared/topics.js`](./shared/topics.js) → [`site.config.js`](./site.config.js) 驅動。
- **Tier 3 金融樣式與橋接**：金融專屬舞台（五檔委託簿、蹺蹺板、保證金水位、Black-Scholes、總經沙盒）置於 [`shared/invest.css`](./shared/invest.css) 及各主題頁內嵌樣式，不污染 `.ka-*`；金融別名 `--gold` / `--tw-up` / `--tw-down` / `--chart-grid` / `--chart-axis` 一律在 `shared/invest.css` 橋接至 `--ka-*`，JS 繪圖必讀 `InvestPrefs.getPalette()`，且 `shared/prefs.js` 與內嵌腳本禁止寫硬編碼 hex/`rgba` 備援色。
- **市場配色切換位置**：台股紅漲綠跌／國際制綠漲紅跌切換一律置於頁面內文 `#invest-market-bar-mount` 控制列（不放 Header）。

## 新增主題 SOP（3 步驟）

1. 複製 `topics/_template/index.html` 至 `topics/<new-slug>/index.html`（引入 `framework.css`、`../../shared/invest.css`、`../../shared/topics.js`、`../../site.config.js`、`registry.js`、`ka.js`、`../../shared/prefs.js`（視需要引入 `../../shared/finance-math.js`）；設定 `<html lang="zh-Hant" data-ka-accent="emerald">` 與 `<body data-ka-base="../.." data-ka-page="<new-slug>">`）。
2. 於 [`shared/topics.js`](./shared/topics.js) 將新主題設為 `status: 'live'` 並補齊 `metrics` 六維分數；首頁地圖、導覽選單／上下頁與比較沙盒雷達圖即會自動同步。
3. 同步更新總站 `beexify.github.io/framework/v1/registry.js` 的 `topicCount` 與 `updatedAt`，並於 `beexify.github.io` 執行 `node scripts/validate.mjs` 確認全數 `PASS`。
