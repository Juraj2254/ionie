#!/bin/sh
# Reel Director kit: one-time install. Safe to run again (it only adds what's missing).
#   sh install.sh            Mac or Linux (a Grok Bot's cloud computer included). No root needed.
# It makes a private Python at ~/.cache/reel-director/venv, installs the kit's libraries,
# makes sure ffmpeg is there, and puts the `reel` command in ~/.local/bin.
set -u
KIT="$(cd "$(dirname "$0")" && pwd)"
CACHE="$HOME/.cache/reel-director"
VENV="$CACHE/venv"
PY="$VENV/bin/python"
BIN="$CACHE/bin"
mkdir -p "$CACHE" "$BIN" "$HOME/.local/bin"
say() { printf '%s\n' "$*"; }
OS="$(uname -s)"; ARCH="$(uname -m)"
export PATH="$BIN:$HOME/.local/bin:$HOME/.cargo/bin:$PATH"

# 1. Python 3.10+ (via uv when the system one is older or missing)
pyok() { "$1" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; }
if [ ! -x "$PY" ] || ! pyok "$PY"; then
  if command -v uv >/dev/null 2>&1 || { say "Installing uv (a fast Python installer)…"; curl -LsSf https://astral.sh/uv/install.sh | sh >/dev/null 2>&1; command -v uv >/dev/null 2>&1; }; then
    uv venv -q -p 3.12 --allow-existing "$VENV" || { say "Couldn't make the Python environment with uv."; exit 1; }
  else
    SYS=""
    for c in python3.13 python3.12 python3.11 python3.10 python3; do
      if command -v "$c" >/dev/null 2>&1 && pyok "$(command -v "$c")"; then SYS="$(command -v "$c")"; break; fi
    done
    [ -n "$SYS" ] || { say "Need Python 3.10 or newer (or internet access to fetch uv)."; exit 1; }
    "$SYS" -m venv "$VENV" || { say "python -m venv failed (on Debian/Ubuntu: apt install python3-venv)."; exit 1; }
  fi
fi
say "Python: $("$PY" --version)"

# 2. Libraries
PKGS="skia-python numpy scipy soundfile kokoro-onnx faster-whisper"
if command -v uv >/dev/null 2>&1; then
  uv pip install -q -p "$PY" $PKGS || "$PY" -m pip install -q $PKGS
else
  "$PY" -m pip install -q --upgrade pip >/dev/null 2>&1
  "$PY" -m pip install -q $PKGS
fi

# 3. Linux: skia needs the OpenGL/EGL and fontconfig system libraries. Try apt (sudo), else unpack the
#    .deb files into the kit's cache without root and point the loader at them.
if [ "$OS" = "Linux" ] && ! "$PY" -c 'import skia' 2>/dev/null; then
  say "Adding the graphics libraries skia needs…"
  NEED="libegl1 libgl1 libglx0 libglvnd0 libopengl0 libfontconfig1 libgles2"
  if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
    sudo -n apt-get update -qq >/dev/null 2>&1; sudo -n apt-get install -y -qq $NEED >/dev/null 2>&1
  elif [ "$(id -u)" = "0" ]; then
    apt-get update -qq >/dev/null 2>&1; apt-get install -y -qq $NEED >/dev/null 2>&1
  fi
  if ! "$PY" -c 'import skia' 2>/dev/null && command -v apt-get >/dev/null 2>&1; then
    # No root: fetch the libraries (and everything they depend on that isn't installed) as .deb files
    # and unpack them privately. Package names differ between releases, so ask apt for the real closure.
    LIBD="$CACHE/syslibs"; mkdir -p "$LIBD/debs" "$LIBD/root"
    PKGL="$(apt-cache depends --recurse --no-recommends --no-suggests --no-conflicts --no-breaks --no-replaces --no-enhances \
            libegl1 libgl1 libfontconfig1 libgles2 libopengl0 2>/dev/null | grep -E '^[a-z0-9]' | sort -u)"
    for p in $PKGL; do
      dpkg -s "$p" >/dev/null 2>&1 && continue
      ( cd "$LIBD/debs" && apt-get download "$p" >/dev/null 2>&1 )
    done
    for d in "$LIBD"/debs/*.deb; do [ -f "$d" ] && dpkg -x "$d" "$LIBD/root"; done
    M="$(gcc -print-multiarch 2>/dev/null || echo "$(uname -m)-linux-gnu")"
    echo "$LIBD/root/usr/lib/$M:$LIBD/root/lib/$M:$LIBD/root/usr/lib" > "$CACHE/ld_path"
  fi
fi
if [ -f "$CACHE/ld_path" ]; then export LD_LIBRARY_PATH="$(cat "$CACHE/ld_path")${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"; fi
"$PY" -c 'import skia' 2>/dev/null || { say "The drawing library (skia) won't load on this computer. Run: $PY -c 'import skia' to see why."; exit 1; }

# 4. ffmpeg with libx264
ffok() { command -v ffmpeg >/dev/null 2>&1 && command -v ffprobe >/dev/null 2>&1 && ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libx264; }
if ! ffok; then
  if [ "$OS" = "Darwin" ] && command -v brew >/dev/null 2>&1; then
    say "Installing ffmpeg (Homebrew)…"; brew install ffmpeg >/dev/null 2>&1
  elif [ "$OS" = "Linux" ]; then
    case "$ARCH" in x86_64|amd64) A=amd64;; aarch64|arm64) A=arm64;; *) A="";; esac
    if [ -n "$A" ]; then
      say "Fetching a static ffmpeg…"
      T="$(mktemp -d)"
      if curl -fsSL "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-$A-static.tar.xz" -o "$T/ff.tar.xz"; then
        tar -xJf "$T/ff.tar.xz" -C "$T" && cp "$T"/ffmpeg-*-static/ffmpeg "$T"/ffmpeg-*-static/ffprobe "$BIN/" && chmod +x "$BIN/ffmpeg" "$BIN/ffprobe"
      fi
      rm -rf "$T"
    fi
  fi
fi
ffok || { say "ffmpeg (with libx264) is missing. Mac: brew install ffmpeg. Linux: apt install ffmpeg."; exit 1; }

# 5. The command
chmod +x "$KIT/bin/reel"
ln -sf "$KIT/bin/reel" "$HOME/.local/bin/reel"
say "Installed. The command: $KIT/bin/reel (also ~/.local/bin/reel)"
"$KIT/bin/reel" doctor
