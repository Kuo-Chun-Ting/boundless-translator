# 功能介紹圖與影片模板

這裡維護正式 Glass 四張圖片與原創菜單的製作來源。

| 製作內容 | 沿用來源 | 要替換的部分 |
| --- | --- | --- |
| Preview 選字介紹圖 | [共用排版](glass/recording.html#selection) | 新操作截圖 |
| 菜單截圖介紹圖 | [共用排版](glass/recording.html#screenshot)、[光束元件](components/beams.js) | 原圖、截圖視窗、譯文及光束座標 |
| 字典介紹圖 | [模板與尺寸](dictionary.md) | 新錄影中的原始字典畫面 |
| Settings 介紹圖 | [Glass](glass/04-settings.html) | 沿用目前畫面 |
| 原創菜單素材 | [菜單排版](original-kit/menu.html)、[產圖程式](original-kit/render.cjs) | 依需求調整網頁文案 |
| 預覽影片 | [影片場景](../video/src/app-store-preview/scenes/Preview.tsx)，元件說明見 [影片來源](../video/README.md) | 錄影片段、時間軸、提示文字與位置 |

## 新錄影版

[Glass 排版](glass/recording.html)使用新錄影擷取的畫面，產出[四張正式圖](../../app-store/image/index.html)，Settings 沿用。

### Glass 設計原則

沿用原有構圖：冷色玻璃背景承托操作畫面，金色箭頭、框選與光束引導視線。精靈使用既有圖檔。

品牌、標題與說明維持原有字體、位置和層級。文字只說明功能，不新增裝飾性標籤。

選字頁將原文與結果放在同一組 Preview 畫面；截圖頁維持左側原圖、右側上下兩張結果。仔細校準裁切、邊距與光束落點，保留完整譯文。

字典頁沿用左右兩個情境，原生介面使用相同縮放比例、主視窗頂端對齊；保留真實卡片位置與外框，釋義沿用目前模板遮蔽。完成後逐張核對文字、邊緣與效果，避免框線或光束遮住結果。

執行 `node media/image/render.cjs` 可逐像素比對現有成圖。另存新版的指令見下方。來源時間點見[擷取紀錄](../assets/screenshots/README.md)。

## 目前採用版本

選字、截圖、查字典與設定各有英文、繁中、簡中、日文、韓文、越南文、泰文與法文八版，皆為 2560 × 1600。可從[八語對照](../../app-store/image/index.html)開啟各張原圖。英文 PNG 在 `app-store/image/`，其餘語言分別在 `zh-tw/`、`zh-cn/`、`ja/`、`ko/`、`vi/`、`th/`、`fr/` 子目錄。八語沿用同一組 App 畫面。

字典採用 Claude 的金色光塵（dust）樣式，提示為「See definitions in your Mac’s built-in dictionary.」。來源是 `glass/dictionary-blur-options.html` 的 `#option-2-dust`，成圖為 `03-dictionary.png`。原始截圖保留，模板只留下 dust 版面。

只重製字典時，加上 `--dictionary-dust`。

## 修改一句譯文

從 [圖片語言檔](locales/) 選擇 `en.json`、`zh-TW.json`、`zh-CN.json`、`ja.json`、`ko.json`、`vi.json`、`th.json` 或 `fr.json`，修改需要的字串。例如，`hover_over_word` 是截圖頁右上方的操作提示。`\n` 表示手動斷行。影片字卡另存於[影片語言檔](../video/src/shared/locales/)。

在專案根目錄執行下列指令，將繁中四張商店圖另存至 `app-store/image/next-zh-tw/`，再從這一套 PNG 裁出兩張首頁圖。輸出目錄都必須尚未存在。

```sh
node media/image/render.cjs --lang zh-TW --write --out image/next-zh-tw
node media/image/render-home.cjs --lang zh-TW --source app-store/image/next-zh-tw --write --out app-store/image/home-next-zh-tw
```

產製其他語言時，將 `--lang` 換成對應的語言代碼（`en`、`zh-CN`、`ja`、`ko`、`vi`、`th` 或 `fr`），並選新的輸出目錄。首頁快捷鍵圖以兩個金框指出欄位，操作說明放在圖下方。

## 截圖構圖

正式 `02-screenshot.png` 採用 1:1：原圖面積與右側兩張結果的總顯示面積相等。結果均寬 450 px，原圖約寬 681 px。沿用 Glass 完整視窗與配色，右側上下對齊；精靈疊在原圖右下角，可覆蓋價格，但避開框選內容。光束落在兩張翻譯字卡左緣。

## 安裝與檢查

在本目錄執行 `npm ci`，首次使用執行 `npx playwright install chromium`。`npm run check` 逐像素比對四張正式英文商店圖；比對其他語言時加上 `-- --lang <語言代碼>`，例如 `-- --lang vi`。首頁產圖需要 FFmpeg，以 `node render-home.cjs --lang zh-TW` 等指令比對該語言兩張 JPG。

要在瀏覽器內檢視可編輯的 HTML 排版，在專案根目錄執行 `python3 -m http.server --bind 127.0.0.1 8000`，再開啟 [Glass 模板繁中預覽](http://127.0.0.1:8000/media/image/glass/recording.html?lang=zh-TW)。三個模板皆可用 `?lang=` 選擇語言。瀏覽器透過本機 HTTP 載入 JSON。

另存成品必須同時提供 `--write --out <新目錄>`。商店圖的相對輸出路徑以 `app-store/` 為基準，首頁圖的相對路徑以執行目錄為基準；兩者都接受絕對路徑。目錄已存在即拒絕寫入。商店圖的 `--recording` 仍可使用，效果與預設相同。若渲染失敗留下不完整目錄，檢查後清理或另選新目錄重跑。原創菜單用 `node original-kit/render.cjs` 重製，會更新 `../assets/original-kit/` 的菜單圖片與預覽。
