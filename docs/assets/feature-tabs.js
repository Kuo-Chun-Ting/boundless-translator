// Feature switcher: the panels sit in a horizontal track with scroll snapping, so a swipe
// follows the finger or trackpad and settles on the nearest feature. The pills follow the track.
const tabs = [...document.querySelectorAll(".feature-tabs [role=tab]")];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
const track = document.querySelector(".feature-track");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let current = 0;
let target = null;

function mark(index) {
  current = index;
  tabs.forEach((tab, i) => {
    const selected = i === index;
    tab.setAttribute("aria-selected", selected);
    tab.tabIndex = selected ? 0 : -1;
    panels[i].inert = !selected;
    if (!selected) panels[i].querySelector("video")?.pause();
  });
}

function show(index) {
  target = index;
  mark(index);
  track.scrollTo({left: panels[index].offsetLeft, behavior: reduceMotion.matches ? "auto" : "smooth"});
}

function nearest() {
  return Math.round(track.scrollLeft / (panels[1].offsetLeft - panels[0].offsetLeft));
}

// While a pill click scrolls past other panels, keep the clicked pill selected.
// Settle on the nearest panel once scrolling stops, even if a swipe interrupts that scroll.
let settle;
track.addEventListener("scroll", () => {
  clearTimeout(settle);
  settle = setTimeout(() => {
    target = null;
    if (nearest() !== current) mark(nearest());
  }, 150);
  if (target === null && nearest() !== current) mark(nearest());
}, {passive: true});

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => show(index));
  tab.addEventListener("keydown", (event) => {
    const next = {
      ArrowDown: index + 1, ArrowRight: index + 1,
      ArrowUp: index - 1, ArrowLeft: index - 1,
      Home: 0, End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const wrapped = (next + tabs.length) % tabs.length;
    show(wrapped);
    tabs[wrapped].focus();
  });
});
