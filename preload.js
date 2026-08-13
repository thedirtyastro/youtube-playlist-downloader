const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  checkTools: () => ipcRenderer.invoke('check-tools'),
  chooseFolder: () => ipcRenderer.invoke('choose-folder'),
  getPlaylist: url => ipcRenderer.invoke('get-playlist', url),
  download: payload => ipcRenderer.send('download', payload),
  onDownloadLine: fn => ipcRenderer.on('download-line', (_, line) => fn(line)),
  onDownloadDone: fn => ipcRenderer.on('download-done', () => fn()),
  onDownloadError: fn => ipcRenderer.on('download-error', (_, msg) => fn(msg))
});
