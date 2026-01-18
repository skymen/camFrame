const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Enable auto-reload in development
try {
  require('electron-reload')(__dirname, {
    electron: path.join(__dirname, 'node_modules', '.bin', 'electron'),
    hardResetMethod: 'exit'
  });
} catch (err) {
  // electron-reload not installed yet
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 400,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
  
  // Prevent window from being minimized
  mainWindow.setMinimizable(false);

  // Handle resize requests from renderer
  ipcMain.on('resize-window', (event, bounds) => {
    if (mainWindow) {
      // Ensure all values are integers
      mainWindow.setBounds({
        x: Math.round(bounds.x),
        y: Math.round(bounds.y),
        width: Math.round(bounds.width),
        height: Math.round(bounds.height)
      });
    }
  });

  // Send current bounds to renderer when requested
  ipcMain.on('get-bounds', (event) => {
    if (mainWindow) {
      event.returnValue = mainWindow.getBounds();
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
