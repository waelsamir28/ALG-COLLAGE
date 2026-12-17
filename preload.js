const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('algDesktop', {
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome
  },
  saveFile: (filename, bytes) => ipcRenderer.invoke('alg:save-file', filename, bytes)
});
