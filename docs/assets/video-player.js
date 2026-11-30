const players = document.querySelectorAll(".demo-player video");

for (const video of players) {
  const button = video.nextElementSibling;

  function showControls() {
    button.hidden = true;
    video.controls = true;
  }

  function showPoster() {
    video.controls = false;
    button.hidden = false;
  }

  button.addEventListener("click", () => {
    showControls();
    video.focus();
    video.play().catch(showControls);
  });
  video.addEventListener("play", () => {
    showControls();
    for (const other of players) {
      if (other !== video) other.pause();
    }
  });
  video.addEventListener("ended", () => {
    if (document.fullscreenElement || video.webkitDisplayingFullscreen) return;
    const hadFocus = document.activeElement === video;
    video.load();
    showPoster();
    if (hadFocus) button.focus({preventScroll: true});
  });
  showPoster();
}
