import * as path from 'path';
import * as os from 'os';
// import * as Sqlite from 'better-sqlite3';

import { app, BrowserWindow, ipcMain, Menu, Notification } from 'electron';

let mainWin: BrowserWindow | null = null;
let loadingWin: BrowserWindow | null = null;

/**
 * 创建窗口
 * @description 创建主应用程序窗口,当窗口成功显示后关闭启动动画窗口
 */
function createMainWin() {
    mainWin = new BrowserWindow({
        width: 1200,
        height: 900,
        minWidth: 800,
        minHeight: 410,
        // frame: false,
        webPreferences: {
            contextIsolation: false,
            nodeIntegration: true,
            defaultEncoding: 'utf8',
            // nodeIntegrationInWorker: true,
            // nodeIntegrationInSubFrames: true
        },
        show: false
    });
    Menu.setApplicationMenu(null);
    mainWin.on('close', () => mainWin = null);
    mainWin.on('maximize', () => mainWin.webContents.send('resize:maximize', true));
    mainWin.on('unmaximize', () => mainWin.webContents.send('resize:maximize', false));
    mainWin.once('ready-to-show', () => {
        if (loadingWin !== null) {
            loadingWin.close();
        }
        mainWin.show();
    });
    mainWin.loadFile(path.join(__dirname, 'index.html'));
    // mainWin.webContents.openDevTools();
}

/**
 * 创建启动窗口
 * @description 创建启动动画窗口,当窗口显示后创建应用程序主窗口,该窗口在主窗口启动并显示后关闭
 */
function createLoadingWin() {
   loadingWin = new BrowserWindow({
        width: 300,
        height: 150,
        frame: false,
        focusable: false,
        alwaysOnTop: true,
        resizable: false,
        show: false
    });
    loadingWin.once('ready-to-show', () => {
        loadingWin.show();
        try {
            // initDb();
            if (mainWin == null) {
                createMainWin();
            }
        } catch (e) {
            loadingWin.close();
        }
    });
    loadingWin.on('close', () => loadingWin = null);
    loadingWin.loadFile(path.join(__dirname, 'loading.html'));
}

/**
 * 创建桌面通知
 * @param {string} title 通知标题
 * @param {string} body 通知内容
 */
function createNotification(title: string, body: string) {
    let notification = new Notification({
        title,
        body,
        subtitle: 'electron-react-template',
        timeoutType: 'never',
        closeButtonText: '知道了',
        icon: path.join(__dirname, 'logo512.png')
    });
    notification.show();
    notification.once('click', () => {
        mainWin.focus();
        notification.close();
    });
    notification.once('close', () => notification = null);
}

/************* 监听应用状态相关事件 ***************/

app.on('ready', () => {
    if (loadingWin == null) {
        createLoadingWin();
    }
});

app.on('activate', () => {
    if (loadingWin === null) {
        createLoadingWin();
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

 // 显示桌面通知
ipcMain.on('notification', (__, title: string, content: string) => {
    createNotification(title, content);
});
