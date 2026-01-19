const { app, BrowserWindow, ipcMain, Menu } = require('electron');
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
let currentCamera = null;
let currentMask = 'ellipse';
let currentAspectRatio = null;

function createMenu() {
  const isMac = process.platform === 'darwin';
  
  const template = [
    // App menu (macOS only)
    ...(isMac ? [{
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }] : []),
    // File menu
    {
      label: 'File',
      submenu: [
        isMac ? { role: 'close' } : { role: 'quit' }
      ]
    },
    // View menu
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
      ]
    },
    // Camera menu
    {
      label: 'Camera',
      submenu: [
        {
          label: 'Select Camera',
          submenu: [] // Will be populated dynamically
        },
        { type: 'separator' },
        {
          label: 'Refresh Cameras',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('refresh-cameras');
            }
          }
        }
      ]
    },
    // Mask menu
    {
      label: 'Mask',
      submenu: [
        {
          label: 'Square',
          type: 'radio',
          checked: currentMask === 'square',
          click: () => {
            currentMask = 'square';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'square');
            }
          }
        },
        {
          label: 'Rounded Square',
          type: 'radio',
          checked: currentMask === 'rounded-square',
          click: () => {
            currentMask = 'rounded-square';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'rounded-square');
            }
          }
        },
        {
          label: 'Squircle',
          type: 'radio',
          checked: currentMask === 'squircle',
          click: () => {
            currentMask = 'squircle';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'squircle');
            }
          }
        },
        {
          label: 'Scoop',
          type: 'radio',
          checked: currentMask === 'scoop',
          click: () => {
            currentMask = 'scoop';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'scoop');
            }
          }
        },
        {
          label: 'Bevel',
          type: 'radio',
          checked: currentMask === 'bevel',
          click: () => {
            currentMask = 'bevel';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'bevel');
            }
          }
        },
        {
          label: 'Octagon',
          type: 'radio',
          checked: currentMask === 'octagon',
          click: () => {
            currentMask = 'octagon';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'octagon');
            }
          }
        },
        {
          label: 'Hexagon',
          type: 'radio',
          checked: currentMask === 'hexagon',
          click: () => {
            currentMask = 'hexagon';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'hexagon');
            }
          }
        },
        {
          label: 'Pentagon',
          type: 'radio',
          checked: currentMask === 'pentagon',
          click: () => {
            currentMask = 'pentagon';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'pentagon');
            }
          }
        },
        {
          label: 'Notch',
          type: 'radio',
          checked: currentMask === 'notch',
          click: () => {
            currentMask = 'notch';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'notch');
            }
          }
        },
        { type: 'separator' },
        {
          label: 'Ellipse',
          type: 'radio',
          checked: currentMask === 'ellipse',
          click: () => {
            currentMask = 'ellipse';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'ellipse');
            }
          }
        },
        {
          label: 'Circle',
          type: 'radio',
          checked: currentMask === 'circle',
          click: () => {
            currentMask = 'circle';
            if (mainWindow) {
              mainWindow.webContents.send('set-mask', 'circle');
            }
          }
        }
      ]
    },
    // Aspect Ratio menu
    {
      label: 'Aspect Ratio',
      submenu: [
        {
          label: '1:1 (Square)',
          click: () => setAspectRatio(1)
        },
        {
          label: '4:3',
          click: () => setAspectRatio(4/3)
        },
        {
          label: '16:9',
          click: () => setAspectRatio(16/9)
        },
        {
          label: '16:10',
          click: () => setAspectRatio(16/10)
        },
        {
          label: '21:9',
          click: () => setAspectRatio(21/9)
        },
        { type: 'separator' },
        {
          label: 'Camera Native',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('set-aspect-ratio', 'native');
            }
          }
        }
      ]
    },
    // Help menu
    {
      role: 'help',
      submenu: [
        {
          label: 'Learn More',
          click: async () => {
            const { shell } = require('electron');
            await shell.openExternal('https://electronjs.org');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function setAspectRatio(ratio) {
  currentAspectRatio = ratio;
  if (mainWindow) {
    const bounds = mainWindow.getBounds();
    const newHeight = Math.round(bounds.width / ratio);
    mainWindow.setBounds({
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: newHeight
    });
  }
}

function updateCameraMenu(cameras) {
  const template = Menu.getApplicationMenu().items;
  const cameraMenu = template.find(item => item.label === 'Camera');
  
  if (cameraMenu) {
    const selectCameraSubmenu = cameraMenu.submenu.items.find(item => item.label === 'Select Camera');
    
    if (selectCameraSubmenu) {
      const cameraItems = cameras.map((camera, index) => ({
        label: camera.label,
        type: 'radio',
        checked: currentCamera === camera.deviceId,
        click: () => {
          currentCamera = camera.deviceId;
          if (mainWindow) {
            mainWindow.webContents.send('select-camera', camera.deviceId);
          }
        }
      }));
      
      selectCameraSubmenu.submenu = Menu.buildFromTemplate(cameraItems.length > 0 ? cameraItems : [
        { label: 'No cameras found', enabled: false }
      ]);
    }
  }
}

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

  // Create menu
  createMenu();

  // Update camera menu when cameras are detected
  ipcMain.on('cameras-detected', (event, cameras) => {
    updateCameraMenu(cameras);
  });

  // Set initial mask from saved settings
  ipcMain.on('set-initial-mask', (event, maskType) => {
    currentMask = maskType;
    createMenu(); // Rebuild menu with correct checked state
  });

  // Handle resize requests from renderer
  ipcMain.on('resize-window', (event, bounds) => {
    if (mainWindow) {
      console.log('setBounds received:', bounds);
      
      // Ensure all values are integers and convert -0 to 0
      const newBounds = {
        x: Math.round(bounds.x) || 0,
        y: Math.round(bounds.y) || 0,
        width: Math.round(bounds.width) || 0,
        height: Math.round(bounds.height) || 0
      };
      
      console.log('setBounds after rounding:', newBounds);
      
      // Validate bounds
      if (isNaN(newBounds.x) || isNaN(newBounds.y) || 
          isNaN(newBounds.width) || isNaN(newBounds.height) ||
          !isFinite(newBounds.x) || !isFinite(newBounds.y) ||
          !isFinite(newBounds.width) || !isFinite(newBounds.height)) {
        console.error('Invalid bounds detected in main process:', newBounds);
        return;
      }
      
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
