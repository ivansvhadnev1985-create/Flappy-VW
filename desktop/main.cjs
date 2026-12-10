'use strict';

const path = require('node:path');
const { app, BrowserWindow, Menu, screen } = require('electron');

function openGame() {
    const workArea = screen.getPrimaryDisplay().workAreaSize;
    const height = Math.min(850, workArea.height - 70);
    const width = Math.min(workArea.width - 30, Math.max(320, Math.round(height * 9 / 16)));
    const window = new BrowserWindow({
        title: 'Flappy VW',
        width,
        height,
        minWidth: 320,
        minHeight: 420,
        useContentSize: true,
        backgroundColor: '#080d17',
        icon: path.join(__dirname, 'icon.png'),
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    });
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', event => event.preventDefault());
    window.loadFile(path.join(__dirname, 'assets', 'index.html'));
}

app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    openGame();
});

app.on('window-all-closed', () => app.quit());
