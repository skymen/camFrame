# CamFrame

A customizable camera overlay app for content creators, streamers, and video producers. Create professional-looking camera frames with multiple shapes, positions, borders, and effects.

## Features

- **Multiple Shapes**: Circle, Square, Rounded Square, Squircle, Scoop, Notch, Bevel, Octagon, Hexagon, Pentagon, and Ellipse
- **Flexible Positioning**: 9 preset positions (corners, sides, center) with customizable sizes
- **Border Styles**: Solid colors, gradients, glow effects, and animated borders
- **Always on Top**: Stays above all other windows for seamless recording/streaming
- **Draggable & Resizable**: Click and drag to move, hover corners to resize
- **Aspect Ratio Lock**: Hold Shift while resizing to maintain aspect ratio
- **Transparent Background**: See through the window to what's behind it
- **Persistent Settings**: Your preferences are saved automatically

## Installation

1. Install dependencies:
```bash
npm install
```

## Usage

### Development Mode
Run the app in development mode:
```bash
npm start
```

### Build for Production
Build for your current platform:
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

## Controls

- **Move**: Click and drag anywhere on the window
- **Resize**: Move your mouse near any corner to reveal resize handles, then drag
- **Maintain Aspect Ratio**: Hold Shift while resizing
- **Settings**: Use the dropdown menus to customize shape, position, and border

## Requirements

- Node.js (v16 or higher recommended)
- npm

## License

ISC
