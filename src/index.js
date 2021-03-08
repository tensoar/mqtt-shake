const path = require('path');
const _ = require('lodash');
const { app, BrowserWindow, ipcMain, dialog, Menu, BrowserView } = require('electron');

let mainWin = null;
const openDevTools = false;

function createMainWin() {
    mainWin = new BrowserWindow({
        width: 1500,
        height: 1000,
        webPreferences: {
            nodeIntegration: true,
            defaultEncoding: 'UTF-8'
        }
    });
    mainWin.loadFile(path.join(__dirname, 'html', 'main.html'));
    mainWin.on('closed', () => mainWin = null);
    // mainWin.webContents.openDevTools();

}

function createBrowserView() {
    const view = new BrowserView({
        webPreferences: {
            nodeIntegration: true,
            defaultEncoding: 'UTF-8'
        }
    });
    mainWin.setBrowserView(view);
    view.setBounds({x: 220, y: 80, width: 740, height: 700});
    view.setAutoResize({
        width: true,
        height: true
    })
    view.webContents.loadFile(path.join(__dirname, 'html', 'gpb_manager.html'));
}


function openAbout() {
    let cwin = new BrowserWindow({
        title: '关于',
        parent: mainWin,
        modal: true,
        autoHideMenuBar: true,
        width: 300,
        height: 200,
        webPreferences: {
            nodeIntegration: true
        }
    })
    cwin.loadFile(`${path.join(__dirname, './html/about.html')}`)
    cwin.show()
}

app.on('ready', () => {
    createMainWin();
    // createBrowserView();
    if (openDevTools) {
        mainWin.webContents.openDevTools();
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (mainWin === null) {
        mainWin = createMainWin();
    }
});

ipcMain.on('collapsed', (event, collapsed) => {
    const x = collapsed? 100: 220;
    const views = mainWin.getBrowserViews();
    _.forEach(views, view => {
        const bounds = view.getBounds();
        bounds.x = x;
        bounds.width = collapsed? bounds.width + 120: bounds.width - 120;
        view.setBounds(bounds);
    })
});

ipcMain.on('open_sub', (event, note) => {
    mainWin.webContents.send('open_sub', note);
})

ipcMain.on('reload_saved_sub', (event, note) => {
    mainWin.webContents.send('reload_saved_sub');
})