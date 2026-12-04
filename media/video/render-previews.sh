#!/bin/sh
# Usage: ./render-previews.sh filename.mp4 [--lang en|zh-TW|zh-CN|ja] [--encode-only]
set -eu
cd "$(dirname "$0")"
name=${1:?usage: render-previews.sh filename.mp4 [--lang en|zh-TW|zh-CN|ja] [--encode-only]}
shift
case "$name" in
  */*|.*) echo 'Use an MP4 filename without a directory.' >&2; exit 1 ;;
  *.mp4) ;;
  *) echo 'Output filename must end with .mp4.' >&2; exit 1 ;;
esac
lang=en
encode_only=false
while [ "$#" -gt 0 ]; do
  case "$1" in
    --lang)
      case "${2:-}" in
        ''|*[!A-Za-z0-9-]*) echo 'Expected a language code after --lang.' >&2; exit 1 ;;
      esac
      lang=$2
      if ! printf '%s\n' src/shared/locales/*.json | grep -Fxq "src/shared/locales/$lang.json"; then
        echo "Unknown language: $lang" >&2; exit 1
      fi
      shift 2 ;;
    --encode-only) encode_only=true; shift ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done
dest=../../app-store/video
output="$dest/$name"
if [ -e "$output" ]; then
  echo "Refusing to overwrite: $output" >&2
  exit 1
fi
mkdir -p out "$dest"
master="out/${name%.mp4}-master.mov"
if [ "$lang" != en ]; then
  master="out/${name%.mp4}-master.$lang.mov"
fi
work=$(mktemp -d "$dest/.preview.XXXXXX")
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
input=$master
if [ "$encode_only" = false ]; then
  input="$work/master.mov"
  npx remotion render PreviewShoo "$input" --codec=h264 --crf=10 \
    --props="{\"lang\":\"$lang\"}" --audio-codec=pcm-16 --concurrency=2
  # Cache the completed master for retries. Encode our own render even if
  # another process publishes a newer master for the same name and language.
  ln "$input" "$work/cache.mov"
  mv -f "$work/cache.mov" "$master"
elif [ ! -f "$master" ]; then
  echo "Missing $lang master: $master" >&2
  exit 1
fi
ffmpeg -v error -n -i "$input" \
  -c:v libx264 -preset slow -profile:v high -level:v 4.0 -pix_fmt yuv420p \
  -r 30 -b:v 11M -minrate 11M -maxrate 11M -bufsize 22M -x264-params nal-hrd=cbr \
  -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -movflags +faststart "$work/video.mp4"
ln "$work/video.mp4" "$output"
echo "wrote $output"
