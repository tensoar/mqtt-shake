"use strict";

var path = require('path');

var _ = require('lodash');

var _require = require('electron'),
    app = _require.app,
    BrowserWindow = _require.BrowserWindow,
    ipcMain = _require.ipcMain,
    dialog = _require.dialog,
    Menu = _require.Menu,
    BrowserView = _require.BrowserView;

var mainWin = null;
var openDevTools = false;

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
  mainWin.on('closed', function () {
    return mainWin = null;
  }); // mainWin.webContents.openDevTools();
}

function createBrowserView() {
  var view = new BrowserView({
    webPreferences: {
      nodeIntegration: true,
      defaultEncoding: 'UTF-8'
    }
  });
  mainWin.setBrowserView(view);
  view.setBounds({
    x: 220,
    y: 80,
    width: 740,
    height: 700
  });
  view.setAutoResize({
    width: true,
    height: true
  });
  view.webContents.loadFile(path.join(__dirname, 'html', 'gpb_manager.html'));
}

function openAbout() {
  var cwin = new BrowserWindow({
    title: '关于',
    parent: mainWin,
    modal: true,
    autoHideMenuBar: true,
    width: 300,
    height: 200,
    webPreferences: {
      nodeIntegration: true
    }
  });
  cwin.loadFile("".concat(path.join(__dirname, './html/about.html')));
  cwin.show();
}

app.on('ready', function () {
  createMainWin(); // createBrowserView();

  if (openDevTools) {
    mainWin.webContents.openDevTools();
  }
});
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
app.on('activate', function () {
  if (mainWin === null) {
    mainWin = createMainWin();
  }
});
ipcMain.on('collapsed', function (event, collapsed) {
  var x = collapsed ? 100 : 220;
  var views = mainWin.getBrowserViews();

  _.forEach(views, function (view) {
    var bounds = view.getBounds();
    bounds.x = x;
    bounds.width = collapsed ? bounds.width + 120 : bounds.width - 120;
    view.setBounds(bounds);
  });
});
ipcMain.on('open_sub', function (event, note) {
  mainWin.webContents.send('open_sub', note);
});
ipcMain.on('reload_saved_sub', function (event, note) {
  mainWin.webContents.send('reload_saved_sub');
});