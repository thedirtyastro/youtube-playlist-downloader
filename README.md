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

Install app dependencies:

    npm install

Run:

    npm start

## Packaging

For a distributable `.app`, install Electron Forge or electron-builder and add a packaging script. The current project is intentionally dependency-light so it is easy to inspect and modify.

Use only with content you own or are authorized to download, and respect YouTube's terms and the rights of content owners.
