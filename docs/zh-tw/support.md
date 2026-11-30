---
layout: page
kind: support
title: 支援
lang: zh-TW
permalink: /zh-tw/support/
---

## 使用前須知

- 需要 Apple 晶片（M1 或更新）及 macOS 15 或更新版本，不支援 Intel Mac。
- Mac App Store 版本的翻譯功能需要年訂閱，價格與試用資格以購買畫面為準。若出現訂閱畫面，先完成購買或恢復購買。

## 首次設定

<div class="setup-guide" markdown="0">
{% include setup-video.html title="首次設定" %}
<div class="setup-steps" markdown="1">

### 選擇翻譯語言 <button type="button" data-start="0" aria-controls="setup-video">0:00</button>

1. 打開 Boundless Translator。首次開啟時會看到語言設定。
2. 在「翻譯來源」選擇原文的語言。
3. 在「翻譯目標」選擇想翻成的語言。

### 開啟輔助使用權限 <button type="button" data-start="12.033333" aria-controls="setup-video">0:12</button>

1. 在其他 App 選取一段文字，按下 `⌘ ⇧ 1`。
2. 在「允許輔助使用」視窗點「打開系統設定」。
3. 如果清單裡沒有 Boundless Translator，點下方的「＋」。若 macOS 要求驗證，使用 Touch ID 或輸入密碼，再從「應用程式」加入 Boundless Translator。
4. 確認 Boundless Translator 旁的開關已打開，關閉「系統設定」。
5. 回到原本的 App，重新選取文字，再按一次 `⌘ ⇧ 1` 查看譯文。

### 開啟螢幕錄製權限 <button type="button" data-start="40.466667" aria-controls="setup-video">0:40</button>

1. 在想翻譯的畫面按下 `⌘ ⇧ 2`。在 Boundless 的「允許螢幕錄製」視窗點「允許」，再從 macOS 的提示打開「系統設定」。
2. 打開 Boundless Translator 旁的開關。若 macOS 要求驗證，使用 Touch ID 或輸入密碼。
3. 看到重新啟動提示時，選擇「結束並重新打開」。App 重開後，回到想翻譯的畫面。
4. 再按一次 `⌘ ⇧ 2`，框選要翻譯的區域。前幾次使用截圖翻譯時，Mac 可能需要一點時間準備文字辨識模型。等「正在準備辨識模型…」的提示消失，就可以選字翻譯。
5. 把滑鼠停在單字上查看翻譯，或拖曳選取一段文字來翻譯。

</div>
</div>

### 語言下載與辭典設定

- 第一次使用某個語言時，macOS 可能會提示下載翻譯資料。請連上網路，等下載完成後再翻譯。
  - 也可到「系統設定」→「一般」→「語言與地區」→「翻譯語言」管理下載。參考 [Apple 的語言下載說明](https://support.apple.com/zh-tw/guide/mac-help/mchldd8b3c15/mac)。
- 如果找不到需要的辭典，打開 Mac 的「辭典」App，在「辭典」→「設定」勾選需要的辭典。下載完成後，回到 Boundless Translator 查字。
  - 參考 [Apple 辭典使用手冊](https://support.apple.com/zh-tw/guide/dictionary/dic34880/mac)。

## 使用方式

以下為預設快捷鍵，可在「偏好設定」更改；點「?」可查看操作說明。

- 在其他 App 選字，按 Command-Shift-1 翻譯。
- 無法直接選字時，按 Command-Shift-2 框選畫面。
  - 滑鼠停在截圖中的單字上，或選取一段文字，即可查看翻譯。
- 在翻譯視窗的原文中選取單字或詞語，點書本圖示查字典。
- 點朗讀按鈕可朗讀原文或譯文。截圖翻譯卡片也提供查字典與朗讀原文的按鈕。

## 常見問題

- 圖片辨識很久：
  - macOS 可能需要先編譯辨識模型，讓模型能在這台 Mac 上執行。辨識會用到數個模型，之後用到尚未編譯的模型時，也可能需要等待。
  - 出現「正在準備辨識模型…」時，請等提示消失後再操作。
- 自動偵測無法判斷原文語言：
  - [Apple 翻譯功能](https://developer.apple.com/documentation/translation/translationsession/configuration/source)會根據原文判斷語言；無法確定時，會請你手動選擇。
  - 若反覆出現提示，將「翻譯來源」從「自動偵測」改成原文的語言。
- 「偏好設定」與翻譯視窗的語言設定：偏好設定會儲存新視窗使用的預設語言；在翻譯視窗內切換語言，只影響目前視窗，不會更改預設值。

## 支援語言

Boundless Translator 使用 macOS 內建的翻譯與文字辨識功能，可用的語言會隨 macOS 版本而不同。

- **選字翻譯**：支援 macOS 可以翻譯的語言，見 [Apple 翻譯語言清單](https://www.apple.com/macos/feature-availability/#translate-system-wide-translation)。
  - 若 macOS 提示下載語言資料，請依照[首次設定](#首次設定)完成下載。
  - 有些語言需要 Apple Intelligence。到「系統設定」→「Apple Intelligence 與 Siri」啟用，並等模型下載完成。使用條件見 [Apple 說明](https://support.apple.com/zh-tw/121115)。
- **截圖翻譯**：圖片裡的原文必須是 macOS 能辨識、也能翻譯的語言，翻譯目標跟選字翻譯一樣。
  - 「翻譯來源」指定的語言（不是自動偵測）不支援文字辨識時，截圖視窗會顯示提示。
- **App 介面**：目前支援所有 macOS 系統語言，見 [Apple 系統語言清單](https://www.apple.com/macos/feature-availability/#system-language)。預設跟隨 macOS，可在「偏好設定」→「介面語言」切換。

安裝 App 後，「偏好設定」的「翻譯來源」與「翻譯目標」選單會列出這台 Mac 目前能選的語言。

## 訂閱管理

- 從選單列或「偏好設定」開啟「訂閱」，即可購買、恢復購買或管理訂閱。
- 取消續訂時，[開啟 Apple 訂閱管理](https://apps.apple.com/account/subscriptions)，選擇 Boundless Translator，再選「取消訂閱」。參考 [Apple 的取消訂閱說明](https://support.apple.com/zh-tw/118428)。
  - 請使用購買時的 Apple 帳號。刪除 App 不會取消訂閱。

## 聯絡我們

- 如需協助，請寄信至 [halila@me.com](mailto:halila@me.com)，附上 App 版本、macOS 版本與問題發生步驟。
  - App 版本與 Build 編號位於「偏好設定」→「?」的右下角，例如 `Version 1.0 (49)`。
