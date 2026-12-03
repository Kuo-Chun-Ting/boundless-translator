import en from "./locales/en.json";
import zhTW from "./locales/zh-TW.json";
import zhCN from "./locales/zh-CN.json";

const locales = { en, "zh-TW": zhTW, "zh-CN": zhCN };
export type Lang = keyof typeof locales;

export function t(lang: Lang, id: keyof typeof en): string {
  const text = locales[lang]?.[id];
  if (!text?.trim()) throw new Error(`Missing video translation: ${lang}/${id}`);
  return text;
}
