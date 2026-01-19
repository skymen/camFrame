<div align="center">
  <img src="icon.svg" alt="CamFrame Icon" width="128" height="128">
  <h1>CamFrame</h1>
  <p>A frameless, always-on-top camera overlay window for macOS</p>
</div>

## Features

- Multiple mask shapes (circle, square, rounded, hexagon, etc.)
- Quick positioning with numpad shortcuts (1-9)
- Smooth animated transitions
- Draggable and resizable with corner handles
- Aspect ratio lock (hold Shift while resizing)
- Always stays on top of other windows

## Usage

Right-click to open the position menu, or use numpad keys 1-9 to quickly snap the window to preset positions.

## Development

```bash
npm install
npm start
```

## Build

```bash
npm run build
```

Build for specific platforms:
```bash
npm run build:mac    # macOS (DMG and ZIP)
npm run build:win    # Windows (NSIS installer and portable)
npm run build:linux  # Linux (AppImage and DEB)
npm run build:all    # All platforms
```

Built apps will be available in the `dist` folder.

