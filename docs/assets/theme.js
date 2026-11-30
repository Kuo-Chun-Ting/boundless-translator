// Loaded in <head> without defer so the theme is set before the first paint.
const root = document.documentElement;
const systemDark = matchMedia("(prefers-color-scheme: dark)");
let saved = null;
try { saved = localStorage.getItem("theme"); } catch {}

function apply(theme) {
  root.dataset.theme = theme;
  document.querySelector(".theme-toggle")?.setAttribute("aria-pressed", theme === "dark");
}

apply(saved || (systemDark.matches ? "dark" : "light"));
systemDark.addEventListener("change", (event) => {
  if (!saved) apply(event.matches ? "dark" : "light");
});
document.addEventListener("DOMContentLoaded", () => apply(root.dataset.theme));
document.addEventListener("click", (event) => {
  if (!event.target.closest(".theme-toggle")) return;
  saved = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", saved); } catch {}
  apply(saved);
});
