# AGENTS.md — Investment Research Lab 開發規範

本 Repo 已接入 **Knowledge Atlas 統一靜態知識頁框架（`framework/v1`）**（`https://beexify.github.io/framework/v1/`）。

## AI 開發與擴充強制規則

1. **三層元件決策順序**：
   - **Tier 1（優先）**：頁面外殼（`#ka-header-mount`、`#ka-pager-mount`、`#ka-footer-mount`）、Hero（`.ka-hero`）、標籤與分段按鈕等基礎介面優先取用 `framework/v1` 的 `.ka-*` 共通元件。
   - **Tier 2（跨領域通用新元件）**：若環境有掛載 `beexify/beexify.github.io`，先收編進 `framework/v1/` 與 `/showcase/`；若未掛載，先以本 Repo 專屬前綴實作並加註 `/* TODO(ka-tier2): 待收編至 framework/v1/ */`，交付時附上待收編補丁清單。
   - **Tier 3（局部領域模擬器）**：金融專屬市場配色（台股紅漲綠跌／國際制綠漲紅跌）、五檔委託簿、蹺蹺板、保證金水位、Black-Scholes 與總經沙盒樣式置於 [`shared/invest.css`](./shared/invest.css) 及各主題頁面內嵌樣式，不得污染 `.ka-*` 命名空間；所有顏色必讀 `--ka-*` Token 與 `InvestPrefs.getPalette()`（同時支援淺色與深色模式）。
2. **嚴禁硬編碼色碼與色票規範**：
   - 異動樣式或新增視覺元素前，先查閱總站 [`DESIGN.md`](https://github.com/beexify/beexify.github.io/blob/main/DESIGN.md)（本機已掛載總站時直接讀取 `beexify.github.io/DESIGN.md`）。
   - 禁止於 CSS、HTML 行內樣式、SVG 或 JS（Canvas／圖表）中硬編碼 hex（`#...`）、`rgb()`/`rgba()`、`hsl()` 或具名色碼；金融別名 `--gold` / `--tw-up` / `--tw-down` / `--chart-grid` / `--chart-axis` 一律在 `shared/invest.css` 橋接至 `--ka-*`，且 `shared/prefs.js` 與各頁內嵌腳本禁止撰寫硬編碼 hex/`rgba` 備援色。若現有 Token 不敷使用，依 Tier 2 流程回填總站 `framework/v1/`，切勿直接寫死色碼。
   - 於總站執行 `node scripts/validate.mjs` 會自動掃描全部已掛載 Repo 的硬編碼色碼，提交前須全數 `PASS`。
3. **嚴格全站統一外殼**：不自訂 Header 客製按鈕或插槽；台股／國際制紅綠配色切換一律置於頁面內文的 `#invest-market-bar-mount` 控制列。
4. **新增主題 SOP**：
   - 複製 `topics/_template/index.html` 至 `topics/<new-slug>/index.html`（引入 `framework.css`、`../../shared/invest.css`、`../../shared/topics.js`、`../../site.config.js`、`registry.js`、`ka.js`、`../../shared/prefs.js`；設定 `<html lang="zh-Hant" data-ka-accent="emerald">` 與 `<body data-ka-base="../.." data-ka-page="<new-slug>">`）。
   - 於 [`shared/topics.js`](./shared/topics.js) 將新主題設為 `status: 'live'` 並補齊 `metrics` 六維分數；首頁地圖、`site.config.js` 導覽選單／上下頁與比較沙盒雷達圖即會自動同步。
   - 同步確認總站 [`beexify/beexify.github.io`](https://github.com/beexify/beexify.github.io) 的 `framework/v1/registry.js` 中 `topicCount` 與 `updatedAt`。
