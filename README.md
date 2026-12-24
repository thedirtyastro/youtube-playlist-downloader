# YouTube Playlist Downloader for Mac

A small local Electron app. Paste a YouTube playlist URL, inspect the items, select what you want, choose MP3 or best available audio, and download to a folder on your Mac.

## Requirements

- macOS
- Node.js 18+
- Homebrew
- yt-dlp
- FFmpeg

Install tools:

    brew install yt-dlp ffmpeg

Get the code and install the app's dependencies:

    git clone https://github.com/thedirtyastro/youtube-playlist-downloader.git
    cd youtube-playlist-downloader
    npm install

Run:

    npm start

## How it works

- `main.js` runs `yt-dlp` to read the playlist and download the items you select. FFmpeg converts them when you choose MP3.
- `renderer.js`, `index.html` and `styles.css` make up the window.
- `preload.js` passes messages between the two.

## Packaging

For a distributable `.app`, install Electron Forge or electron-builder and add a packaging script. The current project is intentionally dependency-light so it is easy to inspect and modify.

Use only with content you own or are authorized to download, and respect YouTube's terms and the rights of content owners.
