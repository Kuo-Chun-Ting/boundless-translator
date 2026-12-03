#!/bin/sh
# Render a homepage film. Existing posters are shared by all languages.
set -eu
cd "$(dirname "$0")"
if [ "$#" -lt 3 ] || [ "$#" -gt 4 ]; then
  echo 'usage: render-website.sh <film> <name> <poster-frame> [lang]' >&2
  exit 1
fi
film=$1
name=$2
poster=$3
lang=${4:-en}
case "$film$name" in
  *[!a-z0-9-]*) echo 'Use lowercase letters, digits and hyphens for <film> and <name>.' >&2; exit 1 ;;
esac
case "$poster" in
  ''|*[!0-9]*) echo '<poster-frame> must be a frame number.' >&2; exit 1 ;;
esac
case "$lang" in
  *[!A-Za-z0-9-]*) echo 'Invalid language code.' >&2; exit 1 ;;
  en) suffix='' ;;
  *) suffix="-$(printf '%s' "$lang" | tr '[:upper:]' '[:lower:]')" ;;
esac
home_assets=../../docs/assets/home
dest=${WEBSITE_VIDEO_DIR:-$home_assets}
video="$dest/$name$suffix.mp4"
still="$dest/$name-poster.jpg"
if [ -e "$video" ]; then
  echo "Refusing to overwrite: $video" >&2
  exit 1
fi
mkdir -p "$dest"
work=$(mktemp -d "$dest/.website-$film.XXXXXX")
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
master="$work/master.mov"
npx remotion render "website-$film" "$master" --codec=h264 --crf=10 \
  --props="{\"lang\":\"$lang\"}" --audio-codec=pcm-16 --concurrency=2
# The published store excerpts start mid-song with an 80 ms fade-in. Only
# selected skips music at the brand cut, fading out for 100 ms and back in.
audio_filter=anull
case "$film" in
  screenshot) audio_filter='afade=t=in:d=0.08' ;;
  selected)
    frames=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames \
      -of default=nw=1:nk=1 "$master")
    cut=$(node -p 'const t = require("./src/shared/film-timing.json");
      Math.round((Number(process.argv[1]) - t.endingFrames) * 48000 / t.fps)' "$frames")
    audio_filter="aresample=48000,afade=t=in:d=0.08,asplit[demo][brand];
      [demo]atrim=end_sample=$cut,afade=t=out:ss=$((cut - 4800)):d=0.10[first];
      [brand]atrim=start_sample=$cut,asetpts=PTS-STARTPTS,afade=t=in:d=0.08[last];
      [first][last]concat=n=2:v=0:a=1"
    ;;
esac
ffmpeg -v error -n -i "$master" -vf scale=1600:900 -af "$audio_filter" \
  -c:v libx264 -preset slow -crf 23 -profile:v high -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart "$work/video.mp4"
if [ "$lang" = en ] && [ ! -e "$home_assets/$name-poster.jpg" ] && [ ! -e "$still" ]; then
  ffmpeg -v error -n -i "$master" -vf "select=eq(n\,$poster),scale=1440:810" \
    -frames:v 1 -q:v 3 "$work/poster.jpg"
  ln "$work/poster.jpg" "$still" || [ -f "$still" ]
fi
ln "$work/video.mp4" "$video"
echo "wrote $video"
