const video = document.getElementById("setup-video");
for (const button of document.querySelectorAll(".setup-guide button[data-start]")) {
  button.addEventListener("click", () => {
    video.currentTime = Number(button.dataset.start);
    video.play().catch(() => video.focus());
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      video.scrollIntoView({block: "start"});
    }
  });
}
