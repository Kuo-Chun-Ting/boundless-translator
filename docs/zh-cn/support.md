---
layout: page
kind: support
title: 支持
lang: zh-CN
permalink: /zh-cn/support/
---

## 使用前须知

- 需要 Apple 芯片（M1 或更新）及 macOS 15 或更高版本，不支持 Intel Mac。
- Mac App Store 版本的翻译功能需要年订阅，价格与试用资格以购买画面为准。如果出现订阅画面，先完成购买或恢复购买。

## 首次设置

<div class="setup-guide" markdown="0">
{% include setup-video.html title="首次设置" %}
<div class="setup-steps" markdown="1">

### 选择翻译语言 <button type="button" data-start="0" aria-controls="setup-video">0:00</button>

1. 打开 Boundless Translator。首次打开时会看到语言设置。
2. 在“翻译来源”中选择原文的语言。
3. 在“翻译目标”中选择想翻成的语言。

### 开启辅助功能权限 <button type="button" data-start="12.033333" aria-controls="setup-video">0:12</button>

1. 在其他 App 中选中一段文字，按下 `⌘ ⇧ 1`。
2. 在“允许辅助功能”窗口中点击“打开系统设置”。
3. 如果列表中没有 Boundless Translator，点击下方的“＋”。如果 macOS 要求验证，使用触控 ID 或输入密码，然后从“应用程序”中添加 Boundless Translator。
4. 确认 Boundless Translator 旁边的开关已打开，关闭“系统设置”。
5. 回到原来的 App，重新选中文字，再按一次 `⌘ ⇧ 1` 查看译文。

### 开启屏幕录制权限 <button type="button" data-start="40.466667" aria-controls="setup-video">0:40</button>

1. 在需要翻译的界面按下 `⌘ ⇧ 2`。在 Boundless 的“允许屏幕录制”窗口中点击“允许”，再按 macOS 的提示打开“系统设置”。
2. 打开 Boundless Translator 旁边的开关。如果 macOS 要求验证，使用触控 ID 或输入密码。
3. 看到重启提示时，选择退出并重新打开 App。App 重启后，回到需要翻译的界面。
4. 再按一次 `⌘ ⇧ 2`，框选要翻译的区域。前几次使用截图翻译时，Mac 可能需要一点时间准备文字识别模型。等“正在准备识别模型…”的提示消失，就可以选词翻译。
5. 将鼠标停在单词上查看翻译，或拖动选中一段文字来翻译。

</div>
</div>

### 语言下载与词典设置

- 首次使用某种语言时，macOS 可能会提示下载翻译资源。请联网下载，完成后再翻译。
  - 也可到“系统设置”→“通用”→“语言与地区”→“翻译语言”管理下载。参考 [Apple 的语言下载说明](https://support.apple.com/zh-cn/guide/mac-help/mchldd8b3c15/mac)。
- 如果找不到需要的词典，打开 Mac 上的“词典”App，在“词典”→“设置”中勾选需要的词典。下载完成后，回到 Boundless Translator 查词。
  - 参考 [Apple 词典使用手册](https://support.apple.com/zh-cn/guide/dictionary/dic34880/mac)。

## 使用方式

以下为默认快捷键，可在“设置”中更改；点击“?”可查看操作说明。

- 在其他 App 中选字，按 Command-Shift-1 翻译。
- 无法直接选字时，按 Command-Shift-2 框选屏幕区域。
  - 将鼠标停在截图中的单词上，或选取一段文字，即可查看翻译。
- 在翻译窗口的原文中选取单词或词语，点击书本图标查词典。
- 点击朗读按钮可朗读原文或译文。截图翻译卡片也提供查词典和朗读原文的按钮。

## 常见问题

- 图片识别很久：
  - macOS 可能需要先编译识别模型，让模型能在这台 Mac 上运行。识别会用到数个模型，之后用到尚未编译的模型时，也可能需要等待。
  - 出现“正在准备识别模型…”时，请等待提示消失后再操作。
- 自动检测无法判断原文语言：
  - [Apple 翻译功能](https://developer.apple.com/documentation/translation/translationsession/configuration/source)会根据原文判断语言；无法确定时，会请你手动选择。
  - 如果反复出现提示，将“翻译来源”从“自动检测”改成原文的语言。
- “设置”与翻译窗口的语言设置：设置会保存新窗口使用的默认语言；在翻译窗口内切换语言，只影响当前窗口，不会更改默认值。

## 支持的语言

Boundless Translator 使用 macOS 内置的翻译与文字识别功能，可用的语言会随 macOS 版本而不同。

- **选字翻译**：支持 macOS 可以翻译的语言，见 [Apple 翻译语言列表](https://www.apple.com/macos/feature-availability/#translate-system-wide-translation)。
  - 如果 macOS 提示下载语言资料，请按照[首次设置](#首次设置)完成下载。
  - 有些语言需要 Apple 智能（Apple Intelligence）。到“系统设置”→“Apple 智能与 Siri”启用，并等待模型下载完成。使用条件见 [Apple 说明](https://support.apple.com/zh-cn/121115)。
- **截图翻译**：图片里的原文必须是 macOS 能识别、也能翻译的语言，翻译目标跟选字翻译一样。
  - “翻译来源”指定的语言（不是自动检测）不支持文字识别时，截图窗口会显示提示。
- **App 界面**：目前支持所有 macOS 系统语言，见 [Apple 系统语言列表](https://www.apple.com/macos/feature-availability/#system-language)。默认跟随 macOS，可在“设置”→“界面语言”切换。

安装 App 后，“设置”的“翻译来源”与“翻译目标”菜单会列出这台 Mac 目前能选的语言。

## 订阅管理

- 从菜单栏或“设置”打开“订阅”，即可购买、恢复购买或管理订阅。
- 取消续订时，[打开 Apple 订阅管理](https://apps.apple.com/account/subscriptions)，选择 Boundless Translator，再选择“取消订阅”。参考 [Apple 的取消订阅说明](https://support.apple.com/zh-cn/118428)。
  - 请使用购买时的 Apple 账号。删除 App 不会取消订阅。

## 联系我们

- 如需帮助，请发送邮件至 [halila@me.com](mailto:halila@me.com)，提供 App 版本、macOS 版本与问题发生时的操作步骤。
  - App 版本和 Build 编号位于“设置”→“?”的右下角，例如 `Version 1.0 (49)`。
