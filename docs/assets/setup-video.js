const video = document.getElementById("setup-video");
for (const button of document.querySelectorAll(".setup-guide button[data-start]")) {
  button.addEventListener("click", (event) => {
    // The button sits inside a <summary>; open its step instead of toggling it.
    event.preventDefault();
    const step = button.closest("details");
    if (step) step.open = true;
    video.currentTime = Number(button.dataset.start);
    video.play().catch(() => video.focus());
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      video.scrollIntoView({block: "start"});
    }
  });
}
