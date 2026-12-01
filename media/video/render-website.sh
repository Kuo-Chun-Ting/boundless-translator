#!/bin/sh
# Usage: ./render-website.sh <film> <name> <poster-frame>
# Renders the website-<film> composition (src/website-demos/<film>/) to the
# homepage as docs/assets/home/<name>.mp4 (1600 × 900) and <name>-poster.jpg
# (1440 × 810, taken at output frame <poster-frame>).
set -eu
cd "$(dirname "$0")"
[ "$#" -eq 3 ] || { echo 'usage: render-website.sh <film> <name> <poster-frame>' >&2; exit 1; }
film=$1
name=$2
poster=$3
case "$film$name" in
  *[!a-z0-9-]*) echo 'Use lowercase letters, digits and hyphens for <film> and <name>.' >&2; exit 1 ;;
esac
case "$poster" in
  ''|*[!0-9]*) echo '<poster-frame> must be a frame number.' >&2; exit 1 ;;
esac
dest=../../docs/assets/home
video="$dest/$name.mp4"
still="$dest/$name-poster.jpg"
for f in "$video" "$still"; do
  if [ -e "$f" ]; then
    echo "Refusing to overwrite: $f" >&2
    exit 1
  fi
done
mkdir -p out
master="out/website-$film-master.mov"
npx remotion render "website-$film" "$master" --codec=h264 --crf=10 \
  --audio-codec=pcm-16 --concurrency=2
ffmpeg -v error -n -i "$master" -vf scale=1600:900 \
  -c:v libx264 -preset slow -crf 23 -profile:v high -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart "$video"
ffmpeg -v error -n -i "$master" -vf "select=eq(n\,$poster),scale=1440:810" \
  -frames:v 1 -q:v 3 "$still"
echo "wrote $video and $still"
