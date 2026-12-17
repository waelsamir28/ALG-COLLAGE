const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs/promises');

// تحسين استهلاك الذاكرة لمعالجة ملفات الطباعة عالية الدقة 300 DPI
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=4096');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 880,
    minWidth: 1024,
    minHeight: 680,
    title: 'ALG-COLLAGE | PRO 300 DPI Edition',
    icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#111215',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: !app.isPackaged
    }
  });

  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });

  win.loadFile(path.join(__dirname, 'index.html'));

  const menu = Menu.buildFromTemplate([
    { label: 'File', submenu: [{ role: 'reload' }, { type: 'separator' }, { role: 'quit' }] },
    { label: 'View', submenu: [{ role: 'togglefullscreen' }, { role: 'resetZoom' }] }
  ]);
  Menu.setApplicationMenu(menu);
}

ipcMain.handle('alg:save-file', async (_event, defaultName, byteArray) => {
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'حفظ ملف الطباعة — ALG-COLLAGE',
    defaultPath: defaultName
  });
  if (canceled || !filePath) return false;
  await fs.writeFile(filePath, Buffer.from(byteArray));
  return true;
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
