const video = document.getElementById("setup-video");
for (const button of document.querySelectorAll(".setup-guide button[data-start]")) {
  button.addEventListener("click", (event) => {
    // The button sits inside a <summary>; open its step instead of toggling it.
    event.preventDefault();
    const step = button.closest("details");
    if (step) step.open = true;
    // Seeking just inside a step keeps Chrome from displaying both adjacent subtitles.
    const offset = button.classList.contains("row") ? 0.001 : 0;
    video.currentTime = Number(button.dataset.start) + offset;
    // Turn the controls on before playing, as the play button does. Chrome keeps subtitles
    // lifted for good when the controls only appear once the film is already playing.
    video.controls = true;
    video.play().catch(() => video.focus());
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      video.scrollIntoView({block: "start"});
    }
  });
}

// Each row starts with its step's subtitle and lasts until the next step;
// a chapter's last row ends at its data-end. Light the row whose step is playing.
const rows = [...document.querySelectorAll(".setup-steps li:has(> .row)")];
const buttons = rows.map((row) => row.querySelector(".row"));
const starts = buttons.map((button) => Number(button.dataset.start));
const ends = buttons.map((button, index) => Number(button.dataset.end ?? starts[index + 1]));
function highlight() {
  const time = video.currentTime + 0.01;
  const playing = starts.findIndex((start, index) => time >= start && time < ends[index]);
  rows.forEach((row, index) => row.classList.toggle("now", index === playing));
}
if (rows.length) {
  video.addEventListener("timeupdate", highlight);
  video.addEventListener("seeked", highlight);
}
