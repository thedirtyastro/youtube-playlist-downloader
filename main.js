const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');

function command(name, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(name, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', d => out += d.toString());
    p.stderr.on('data', d => err += d.toString());
    p.on('error', reject);
    p.on('close', code => code === 0 ? resolve(out) : reject(new Error(err || `${name} exited ${code}`)));
  });
}

function streamCommand(name, args, onLine) {
  return new Promise((resolve, reject) => {
    const p = spawn(name, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stdout.on('data', d => d.toString().split(/\r?\n/).filter(Boolean).forEach(onLine));
    p.stderr.on('data', d => err += d.toString());
    p.on('error', reject);
    p.on('close', code => code === 0 ? resolve() : reject(new Error(err || `${name} exited ${code}`)));
    streamCommand.last = p;
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 980, height: 760, minWidth: 760, minHeight: 620,
    title: 'Playlist Downloader',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('check-tools', async () => {
  const result = { ytdlp: false, ffmpeg: false };
  try { await command('yt-dlp', ['--version']); result.ytdlp = true; } catch {}
  try { await command('ffmpeg', ['-version']); result.ffmpeg = true; } catch {}
  return result;
});

ipcMain.handle('choose-folder', async () => {
  const r = await dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});

ipcMain.handle('get-playlist', async (event, url) => {
  if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(url)) throw new Error('Please paste a YouTube URL.');
  const raw = await command('yt-dlp', ['--flat-playlist', '--dump-single-json', '--no-warnings', url]);
  const data = JSON.parse(raw);
  return {
    title: data.title || 'Playlist',
    entries: (data.entries || []).filter(Boolean).map((e, i) => ({
      index: i + 1,
      title: e.title || `Item ${i + 1}`,
      duration: e.duration || null,
      id: e.id || null
    }))
  };
});

ipcMain.on('download', (event, { url, items, folder, format }) => {
  const output = path.join(folder, '%(playlist_index)02d - %(title)s.%(ext)s');
  const args = [url, '--no-warnings', '--newline', '--ignore-errors', '--output', output];
  if (items && items.length) args.push('--playlist-items', items.join(','));
  if (format === 'mp3') args.push('-x', '--audio-format', 'mp3', '--audio-quality', '0');
  else args.push('-f', 'bestaudio/best');
  const sender = event.sender;
  const p = spawn('yt-dlp', args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let err = '';
  p.stdout.on('data', d => d.toString().split(/\r?\n/).filter(Boolean).forEach(line => sender.send('download-line', line)));
  p.stderr.on('data', d => err += d.toString());
  p.on('error', e => sender.send('download-error', e.message));
  p.on('close', code => sender.send(code === 0 ? 'download-done' : 'download-error', code === 0 ? '' : (err || `yt-dlp exited ${code}`)));
});
