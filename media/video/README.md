# App Store 預覽與支援頁影片

App Store 的成品是 [preview.mp4](../../app-store/video/preview.mp4)，29.9 秒，使用 shoo 字卡音效與底部單行音樂署名。署名含曲名、作者、來源、授權網址與節錄／淡入淡出說明。在 Remotion Studio 選 `PreviewShoo` 可預覽商店影片，選 `FirstTimeSetup` 可預覽支援頁教學。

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
- `npm run render -- my-preview.mp4 --encode-only` 只重新編碼同名母帶，限母帶存在且輸出 MP4 尚不存在時使用。
- 成品寫到 `../../app-store/video/`，檔案已存在即拒絕覆蓋。母帶放 `out/<成品名稱>-master.mov`，屬於可重製暫存，不納入 Git；清除後須先完整渲染。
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

改提示文字後，閱讀時間會依字數重算，仍需確認影片不超過 30 秒。更換錄影時，依新代理檔重新量測時間軸、鏡頭、游標與字典遮蔽；若解析度變更，同步調整 `src/shared/theme.ts` 的 `SOURCE`。格數指 30 fps 代理檔，不是原始 MOV 的影格編號。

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
| 操作提示的文字和按鍵 | `src/first-time-setup/prepare/footage/cues.json` |
| 操作提示的位置、出現時間及字典遮蔽 | `src/first-time-setup/Recording.tsx`。時間以各剪輯片段的第一格為零。 |
| 原始錄影剪點及個資遮罩 | `src/first-time-setup/prepare/footage/prepare.py`、`src/first-time-setup/prepare/footage/masks.py`。改剪點時，一併核對該段的格數和提示、音效位置。 |
| 點擊、快捷鍵、快門、滑鼠停留音效 | `src/first-time-setup/prepare/audio/cues.json`。配樂、音量與淡入淡出在 `src/first-time-setup/prepare/audio/prepare.py`。 |

改了錄影、提示圖或混音素材後，重新執行 `--prepare-only` 再預覽。完整輸出會自行準備素材。錄影來自 `../assets/recording/` 的三支設定 MOV，字典遮蔽沿用商店預覽畫面。音軌從原始配樂及音效重混，封裝時直接保留產出的 AAC。

教學片尾的背景沿用商店預覽最後 45 格。`Titles.tsx` 透過 `Preview.tsx` 的 `PREVIEW_TOTAL_FRAMES` 定位；調整商店預覽長度時，也要檢查教學片尾。

若修改章節起點，發布時請同步更新三語支援頁的 `data-start` 和顯示時間。

## 首頁功能影片

官網首頁功能切換區的影片放在 `src/website-demos/`，每支影片一個資料夾：

| 位置 | 內容 |
| --- | --- |
| `src/website-demos/shared/WebsiteFilm.tsx` | 共用外框：玻璃背景、片尾品牌字卡（含配樂署名）與配樂。首頁旁邊已有功能名稱，所以沒有片頭標題。 |
| `src/website-demos/pin-window/PinWindowDemo.tsx` | 釘選視窗：從譯文已顯示的翻譯視窗開始，選字與快捷鍵留給選字翻譯影片。時間軸、鏡頭、提示文字與音效都在這裡。錄影來源 `../assets/recording/pin window.mov`，各動作的畫格寫在檔案開頭的註解。 |

提示泡泡、點擊標記、時間軸與停格規則沿用商店預覽的 `src/app-store-preview/components/` 與 `timeline/`，音效與配樂也相同。在 Studio 選 `website-pin-window` 可預覽。

在本目錄執行：

```sh
./prepare-media.sh
./render-website.sh pin-window pin 120
```

三個參數依序是影片資料夾、首頁檔名與封面取用的輸出格數。成品寫到 `../../docs/assets/home/pin.mp4`（1600 × 900）與 `pin-poster.jpg`（1440 × 810），檔案已存在即拒絕覆蓋；要更新時先移走舊檔。母帶放 `out/website-<影片>-master.mov`，不納入 Git。

新增首頁影片時，在 `src/website-demos/` 開一個資料夾，用 `WebsiteFilm` 包住場景，在 `src/Root.tsx` 以 `website-<資料夾>` 註冊。首頁現有的選字翻譯、截圖翻譯影片是從商店預覽剪出的，尚未納入這個流程。
