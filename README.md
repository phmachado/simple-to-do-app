# To-Do List

A simple browser extension that keeps a lightweight to-do list in the toolbar popup. No accounts, no backend — tasks are stored locally in your browser.

## Features

- Add, complete, and delete tasks
- Drag and drop to reorder
- Light and dark themes (saved between sessions)
- Completion animation when marking a task done
- English and Brazilian Portuguese UI (based on browser language)
- Today's date shown in the header

## Installation

### Chrome / Chromium / Edge

1. Clone or download this repository.
2. Open `chrome://extensions` (or `edge://extensions` in Edge).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select this project folder.

The extension icon appears in the toolbar. Click it to open the to-do popup.

## Usage

- Type a task in the input field and press **Enter** or click **+** to add it.
- Check a task to mark it complete — it animates out and is removed from the list.
- Click **×** to delete a task without completing it.
- Drag the **⠿** handle to reorder tasks.
- Toggle the sun/moon switch in the header to change themes.

Tasks and theme preference are saved in `localStorage` and persist across browser restarts.

## Project structure

```
simple-to-do-app/
├── manifest.json   # Extension manifest (Manifest V3)
├── popup.html      # Popup markup
├── popup.css       # Styles and animations
├── popup.js        # App logic and storage
└── icons/          # Extension icons (16, 48, 128 px)
```

## Development

This is a plain HTML/CSS/JS extension with no build step. After editing files, reload the extension on `chrome://extensions` to see changes.

## License

No license file is included. Add one if you plan to distribute or open-source the project.
