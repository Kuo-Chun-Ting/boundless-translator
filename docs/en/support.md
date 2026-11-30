---
layout: page
kind: support
title: Support
lang: en
permalink: /en/support/
---

## Before you start

- Requires Apple silicon (M1 or later) and macOS 15 or later. Intel Macs are not supported.
- Translation in the Mac App Store edition requires an annual subscription. Check the purchase screen for pricing and trial eligibility. If the subscription screen appears, purchase or restore your subscription.

## Initial setup

<div class="setup-guide" markdown="0">
{% include setup-video.html title="Initial setup" %}
<div class="setup-steps" markdown="1">

### Choose your languages <button type="button" data-start="0" aria-controls="setup-video">0:00</button>

1. Open Boundless Translator. The language settings appear on first launch.
2. Under Translate From, choose the language of the original text.
3. Under Translate To, choose the language you want to read.

### Allow Accessibility access <button type="button" data-start="12.033333" aria-controls="setup-video">0:12</button>

1. Select some text in another app and press `⌘ ⇧ 1`.
2. In the Allow Accessibility window, click Open System Settings.
3. If Boundless Translator is missing from the list, click the + below it. Use Touch ID or enter your password if prompted, then add Boundless Translator from Applications.
4. Make sure the switch next to Boundless Translator is on, then close System Settings.
5. Return to the original app, select the text again, and press `⌘ ⇧ 1` to see the translation.

### Allow Screen Recording <button type="button" data-start="40.466667" aria-controls="setup-video">0:40</button>

1. With the content you want to translate on screen, press `⌘ ⇧ 2`. Click Allow in the Boundless Translator window, then click Open System Settings in the macOS prompt.
2. Turn on the switch next to Boundless Translator. Use Touch ID or enter your password if prompted.
3. If macOS asks you to restart the app, click Quit & Reopen. Once the app reopens, return to the content you want to translate.
4. Press `⌘ ⇧ 2` again and drag to capture the area. The first few times you use screenshot translation, your Mac may need time to prepare its text recognition models. When “Preparing recognition models…” disappears, you can select text to translate.
5. Hover over a word to see its translation, or drag to translate a passage.

</div>
</div>

### Language downloads and dictionaries

- The first time you use a language, macOS may ask you to download it. Connect to the internet and wait for the download to finish before translating.
  - You can also manage downloads in System Settings → General → Language & Region → Translation Languages. See [Apple’s language download instructions](https://support.apple.com/guide/mac-help/mchldd8b3c15/mac).
- If the dictionary you need is missing, open the Dictionary app on your Mac. Choose Dictionary → Settings and select the dictionary you want. Once it downloads, return to Boundless Translator to look up a word.
  - See [Apple’s Dictionary User Guide](https://support.apple.com/guide/dictionary/dic34880/mac).

## How to use

These are the default shortcuts. Change them in Preferences, or click “?” for instructions.

- Select text in another app and press Command-Shift-1 to translate.
- If you cannot select text directly, press Command-Shift-2 to capture an area.
  - Hover over a word or select text in the screenshot to see its translation.
- Select a word or phrase in the translation window’s source text and click the book icon to look it up.
- Click a Read Aloud button to hear the source text or translation. Screenshot translation cards also have buttons for dictionary lookup and reading the source text aloud.

## Common questions

- Image recognition takes a long time:
  - macOS may need to compile a recognition model, preparing it to run on your Mac. Recognition uses several models, so you may need to wait again when a model that has not yet been compiled is used.
  - If “Preparing recognition models…” appears, wait for it to disappear before interacting.
- Auto Detect cannot identify the source language:
  - [Apple’s translation feature](https://developer.apple.com/documentation/translation/translationsession/configuration/source) identifies the language from the original text. If it is unclear, it asks you to choose a language.
  - If the prompt keeps appearing, change Translate From from Auto Detect to the language of the original text.
- Language settings in Preferences and the translation window: Preferences saves the default languages for new windows. Changing languages in a translation window affects only that window and does not change the defaults.

## Supported languages

Boundless Translator uses macOS for translation and text recognition. Available languages vary by macOS version.

- **Selected-text translation:** Supports the languages macOS can translate. See [Apple’s translation language list](https://www.apple.com/macos/feature-availability/#translate-system-wide-translation).
  - If macOS asks you to download language resources, follow [Initial setup](#initial-setup).
  - Some languages require Apple Intelligence. Turn it on in System Settings → Apple Intelligence & Siri and wait for the models to finish downloading. See [Apple’s requirements](https://support.apple.com/121115).
- **Screenshot translation:** The language of the text in the image must support both text recognition and translation in macOS. Target languages are the same as for selected-text translation.
  - If you choose a language in Translate From instead of Auto Detect and it does not support text recognition, the screenshot window shows a notice.
- **App interface:** Currently supports all [macOS system languages](https://www.apple.com/macos/feature-availability/#system-language). It follows macOS by default. To change it, open Preferences → App Language.

After installing the app, check Translate From and Translate To in Preferences for the languages you can select on your Mac.

## Subscription management

- Open Subscription from the menu bar or Preferences to purchase, restore purchases or manage your subscription.
- To cancel renewal, [open Apple’s subscription management](https://apps.apple.com/account/subscriptions), choose Boundless Translator, and select Cancel Subscription. See [Apple’s cancellation instructions](https://support.apple.com/118428).
  - Use the Apple Account you used to subscribe. Deleting the app does not cancel the subscription.

## Contact

- For help, email [halila@me.com](mailto:halila@me.com) with your app version, macOS version, and the steps that caused the problem.
  - Find the app version and build number at the bottom right of Preferences → “?”, for example `Version 1.0 (49)`.
