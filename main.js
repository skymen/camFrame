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
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false
    }
  });

  mainWindow.loadFile('index.html');
  
  // Prevent window from being minimized
  mainWindow.setMinimizable(false);

  // Handle resize requests from renderer
  ipcMain.on('resize-window', (event, bounds) => {
    if (mainWindow) {
      // Ensure all values are integers
      const newBounds = {
        x: Math.round(bounds.x),
        y: Math.round(bounds.y),
        width: Math.round(bounds.width),
        height: Math.round(bounds.height)
      };
      mainWindow.setBounds(newBounds);
      
      // Force a repaint to prevent ghosting on transparent windows
      mainWindow.webContents.invalidate();
    }
  });

  // Send current bounds to renderer when requested
  ipcMain.on('get-bounds', (event) => {
    if (mainWindow) {
      event.returnValue = mainWindow.getBounds();
    }
  });

  // Get screen info for positioning
  ipcMain.on('get-screen-info', (event) => {
    const { screen } = require('electron');
    const currentBounds = mainWindow.getBounds();
    const displays = screen.getAllDisplays();
    
    // Find which display the window is on
    let currentDisplay = displays[0];
    for (const display of displays) {
      const area = display.workArea;
      if (currentBounds.x >= area.x && currentBounds.x < area.x + area.width &&
          currentBounds.y >= area.y && currentBounds.y < area.y + area.height) {
        currentDisplay = display;
        break;
      }
    }
    
    event.returnValue = currentDisplay.workArea;
  });

  // Check if cursor is inside window bounds
  ipcMain.on('is-cursor-inside', (event) => {
    const { screen } = require('electron');
    const cursorPos = screen.getCursorScreenPoint();
    const bounds = mainWindow.getBounds();
    
    const inside = cursorPos.x >= bounds.x && 
                   cursorPos.x <= bounds.x + bounds.width &&
                   cursorPos.y >= bounds.y && 
                   cursorPos.y <= bounds.y + bounds.height;
    
    event.returnValue = inside;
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
