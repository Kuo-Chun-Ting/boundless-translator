# App Store 預覽與官網影片

App Store 完整宣傳片有[英文](../../app-store/video/preview.mp4)、[繁中](../../app-store/video/preview-zh-tw.mp4)與[簡中](../../app-store/video/preview-zh-cn.mp4)三版。三版均為 29.9 秒，共用場景、配樂、shoo 字卡音效，以及片尾底部的單行英文音樂署名。在 Remotion Studio 選 `PreviewShoo` 可預覽商店影片，選 `FirstTimeSetup` 可預覽官網「開始使用」頁的教學。

新版先另存；使用者明確要求取代後才更新正式檔。來源維護一份，提交依使用者指示。

## 執行

在本目錄執行，需要 Node（版本見 package.json）與 FFmpeg：

```sh
npm ci
./prepare-media.sh
npm run lint
npx remotion compositions src/index.ts
npm run render -- my-preview.mp4
```

- `prepare-media.sh` 將 `../assets/recording/` 轉成 `public/media/` 的 30 fps 代理檔；檔案已更新則跳過。
- 成品按指定檔名寫到 `../../app-store/video/`。已有同名檔時，請改用新檔名。
- `--lang` 可選 `en`（預設）、`zh-TW` 或 `zh-CN`。例如修改 [zh-TW.json](src/shared/locales/zh-TW.json) 的 `open_dictionary` 後，執行 `npm run render -- preview-v2-zh-tw.mp4 --lang zh-TW`，即可在兩段查字典示範中看到新譯文。
- 僅重做 MP4 編碼時，在相同指令加上 `--encode-only`。英文使用 `out/<檔名去掉 .mp4>-master.mov`，中文使用 `out/<檔名去掉 .mp4>-master.<語言>.mov`。此模式需要同名、同語言的現有母帶，以及尚未使用的成品路徑。改譯文後請執行完整渲染。
- `prepare-sfx.sh`、`prepare-card-sfx.sh` 從 `sfx-source/` 重製音效。操作音效在 `public/sfx/ui/`，字卡音效在 `public/sfx/kenney/`，配樂在 `public/audio/`。
- 單格檢查：`npx remotion still PreviewShoo /tmp/preview.png --frame=140`。

## 修改位置

以下路徑相對本目錄：

| 檔案 | 用途 |
| --- | --- |
| `src/app-store-preview/scenes/Preview.tsx` | 段落順序、片尾標語、配樂 |
| `src/app-store-preview/scenes/SelectedTextDemo.tsx` | 選字翻譯時間軸、鏡頭、提示與字典遮蔽 |
| `src/app-store-preview/scenes/ScreenshotDemo.tsx` | 截圖翻譯時間軸、鏡頭、提示、hover 框、字卡音效與字典遮蔽 |
| `src/Root.tsx` | 註冊正式版本及字卡音效提前格數 |
| `src/app-store-preview/components/` | 操作提示、字典遮罩、功能標題與音樂 |
| `src/shared/Brand.tsx`、`src/shared/Glass.tsx` | 兩支影片共用的品牌片尾與玻璃背景 |
| `src/app-store-preview/timeline/` | 片段、定格、鏡頭與閱讀時間計算 |
| `src/shared/theme.ts` | 1920 × 1080、30 fps、色彩與動態曲線 |

首頁和商店場景用英文計算停格長度。改英文時要核對商店片長與首頁剪點；繁簡中文沿用相同格數。更換錄影時，依新代理檔重新量測時間軸、鏡頭、游標與字典遮蔽；若解析度變更，同步調整 `src/shared/theme.ts` 的 `SOURCE`。格數以 30 fps 代理檔為準。

## 影片的語言

英、繁中、簡中的字卡、章節和片尾標語各放在 [locales](src/shared/locales/) 裡的一個 JSON 檔。相同的字卡代號可用在不同影片。例如改 `zh-TW.json` 的 `open_dictionary`，選字、截圖與首次設定教學就會一起用新譯文。音樂署名保留原文。

在本目錄先跑 `./prepare-media.sh`，再用下列指令把單一語言的四支影片另存到 `out/localized/`。語言可填 `en`、`zh-TW` 或 `zh-CN`。

```sh
WEBSITE_VIDEO_DIR=out/localized ./render-website.sh selected selected 120 zh-TW
WEBSITE_VIDEO_DIR=out/localized ./render-website.sh screenshot screenshot 120 zh-TW
WEBSITE_VIDEO_DIR=out/localized ./render-website.sh pin-window pin 120 zh-TW
npm run render:setup -- --lang zh-TW
```

確認剪點、音效、字卡位置及章節跳轉後，首頁 MP4 放在 `docs/assets/home/`，首次設定的 MP4 和 JPG 放在 `docs/assets/`（皆相對專案根目錄）。英文用原名，中文檔名加上 `-zh-tw` 或 `-zh-cn`。首頁共用三張封面，首次設定的封面依語言輸出。

新增語言時，依英文檔補齊代號，並在 [locales.ts](src/shared/locales.ts) 登記語言。需要指定地區字形時，在 [video-fonts.css](src/shared/video-fonts.css) 設定該語言的字型。確認四支成片與教學封面後，在 `docs/_data/home.yml` 該語言的 `video_suffix` 填入檔名後綴。省略這個欄位時，該語言的網頁會播放英文版。

一般預覽使用平行渲染與編碼，同一份程式重跑也可能產生不同的 MP4。需要逐格比對時，前後兩版要固定 Chromium 版本與繪圖參數，以 PNG 逐格渲染（`--image-format=png --disallow-parallel-encoding`），並在最後一道 FFmpeg 轉檔使用 `-threads:v 1`。另核對音訊、時間戳與正式成品的雜湊。

[音訊授權](licenses/README.md)

## 首次設定教學

使用 macOS、Swift、Python 3.9 或更新版、Node 與 FFmpeg。在本目錄執行：

```sh
npm ci
npm run render:setup -- --prepare-only
npm run dev
```

在 Studio 選 `FirstTimeSetup`，可逐格查看提示、遮罩與停格。要輸出完整影片，執行：

```sh
npm run render:setup -- setup-review.mp4
```

成品會另存到 `../assets/recording/setup-review.mp4`。每次請用新檔名。官網「開始使用」頁使用 [first-time-setup.mp4](../../docs/assets/first-time-setup.mp4)，發布時再替換。

| 想調整的內容 | 修改位置 |
| --- | --- |
| 段落順序、長度與章節名稱 | `src/first-time-setup/timeline.json`。後續段落、音效起點與 MP4 章節會依格數重算。 |
| 譯文停格時間 | 在時間軸調整 `08` 的 `frames`。超出原始錄影長度的部分就是停格；之後的字典畫面、點擊與片尾會跟著移動。 |
| 過場標題、出場動畫及品牌片尾 | `src/first-time-setup/Titles.tsx`、`src/first-time-setup/prepare/titles/prepare.py` |
| 操作提示的文字代號和按鍵 | `src/first-time-setup/prepare/footage/cues.json`。各語言顯示的文字在 `src/shared/locales/`。 |
| 操作提示的位置、出現時間及字典遮蔽 | `src/first-time-setup/Recording.tsx`。時間以各剪輯片段的第一格為零。 |
| 原始錄影剪點及個資遮罩 | `src/first-time-setup/prepare/footage/prepare.py`、`src/first-time-setup/prepare/footage/masks.py`。改剪點時，一併核對該段的格數和提示、音效位置。 |
| 點擊、快捷鍵、快門、滑鼠停留音效 | `src/first-time-setup/prepare/audio/cues.json`。配樂、音量與淡入淡出在 `src/first-time-setup/prepare/audio/prepare.py`。 |

改了錄影、提示圖或混音素材後，重新執行 `--prepare-only` 再預覽。完整輸出會自行準備素材。錄影來自 `../assets/recording/` 的三支設定 MOV，字典遮蔽沿用商店預覽畫面。音軌從原始配樂及音效重混，封裝時直接保留產出的 AAC。

教學片尾的背景沿用商店預覽最後 45 格。`Titles.tsx` 透過 `Preview.tsx` 的 `PREVIEW_TOTAL_FRAMES` 定位；調整商店預覽長度時，也要檢查教學片尾。

若修改章節起點，發布時請同步更新三語「開始使用」頁的 `data-start` 和顯示時間。

## 首頁功能影片

官網首頁的選字與截圖短片共用商店預覽場景，從各自的操作片段接到商店片尾，保留原本的配樂位置。釘選影片有自己的場景。

| 位置 | 內容 |
| --- | --- |
| `src/website-demos/shared/PreviewExcerpt.tsx` | 首頁選字與截圖影片的剪點與商店片尾。 |
| `src/website-demos/shared/WebsiteFilm.tsx` | 釘選影片的玻璃背景、片尾品牌字卡、配樂署名與配樂。 |
| `src/website-demos/pin-window/PinWindowDemo.tsx` | 釘選視窗：從譯文已顯示的翻譯視窗開始，選字與快捷鍵留給選字翻譯影片。時間軸、鏡頭、提示文字與音效都在這裡。錄影來源 `../assets/recording/pin window.mov`，各動作的畫格寫在檔案開頭的註解。 |

提示泡泡、點擊標記、時間軸與停格規則沿用商店預覽的 `src/app-store-preview/components/` 與 `timeline/`，音效與配樂也相同。在 Studio 選 `website-pin-window` 可預覽。

在本目錄執行：

```sh
./prepare-media.sh
./render-website.sh pin-window pin 120
```

前三個參數是影片代號、首頁檔名與封面格數；第四個是語言，預設英文。預設成品路徑為 `../../docs/assets/home/`，已有同名影片時請另存。已有的首頁封面直接沿用。Remotion Studio 的三個首頁項目是 `website-selected`、`website-screenshot` 與 `website-pin-window`。
