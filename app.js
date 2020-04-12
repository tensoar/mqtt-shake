const {app, BrowserWindow, Menu, ipcMain} = require('electron')
const path = require('path')
// const storage = require('./js/storage')
// const server = require('./server/server')

let mainWin = null
let affinityCount = 1
let winSet = new Set()
// server.startServer()

function createWindow () {
    mainWin = new BrowserWindow({
        width: 900,
        height: 800,
        webPreferences: {nodeIntegration: true}
    })
    mainWin.loadFile(`./html/main.html`)

    // mainWin.webContents.openDevTools()  // 打开开发者工具
    mainWin.on('closed', () => {
        mainWin = null
    })
}

function createMenu () {
    let menuTemplate = [{
        label: "文件",
        submenu: [{
            label: "新建 (New)",
            accelerator: "Alt+N",
            click: (menuItem, focusedWin) => openAddSubWin(menuItem, focusedWin)
        }, {
            label: "打开 (Open)",
            accelerator: "Alt+O",
            click: (menuItem, focusedWin) => openSavedSubWin(menuItem, focusedWin)
        }]
    }, {
        label: "功能",
        submenu: [{
            label: "发布",
            accelerator: "Alt+P",
            click: (menuItem, focusedWin) => openPublishWin(menuItem, focusedWin)
        }]
    } ,{
        label: "Help",
        role: "help",
        submenu: [{
            label: "关于",
            accelerator: "Alt+A",
            click: (menuItem, focusedWin) => about(focusedWin)
        }]

    }]
    const menu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(menu);
}

app.on('ready', () => {
    createWindow()
    createMenu()
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})

app.on('activate', () => {
    if (mainWin == null) {
        createWindow()
    }
})

ipcMain.on('open_sub', (event, options, inNewWin) => {
    event.sender.send('close_add_sub')
    openSubWin(options, inNewWin)
})
ipcMain.on('new_sub', (event, winId) => {
    openAddSubWin(null, BrowserWindow.fromId(winId))
})
ipcMain.on('open_saved_sub', (event, winId) => {
    openSavedSubWin(null, BrowserWindow.fromId(winId))
})

function openAddSubWin(menuItem, focusedWin) {
    let cwin = new BrowserWindow({
        title: '添加订阅',
        parent: focusedWin,
        modal: true,
        autoHideMenuBar: true,
        width: 650,
        height: 620,
        webPreferences: {
            nodeIntegration: true
        }
    })
    cwin.loadFile(`${path.join(__dirname, './html/add_sub.html')}`)
    cwin.show()
}

async function openSubWin(options, inNewWin) {
    for (let option of options) {
        console.log('oprn sub, option = ', options)
        // await storage.addToTemp(option)
        // await createOneSubWin(option, inNewWin)
        // console.log(option)
        let subWin = null
        // inNewWin = 'n'
        if (inNewWin === 'y') {
            subWin = new BrowserWindow({
                width: 900,
                height: 800,
                webPreferences: {
                    nodeIntegration: true,
                    affinity: affinityCount.toString()
                }
            })
            affinityCount += 1
            // winSet.add(subWin)
        } else {
            subWin = mainWin
        }
        subWin.loadURL(`file://${path.join(__dirname, './html/sub_tab.html')}`)
        subWin.webContents.on('did-finish-load', function() {
            subWin.webContents.send(`init${subWin.id}`, option);
        })
    }
    // console.log(winSet.size)
    
}

async function createOneSubWin(option, inNewWin) {
    return new Promise((resolve, reject) => {
        let subWin = null
        // inNewWin = 'n'
        if (inNewWin === 'y') {
            subWin = new BrowserWindow({
                width: 900,
                height: 800,
                webPreferences: {nodeIntegration: true}
            })
        } else {
            subWin = mainWin
        }
        subWin.loadFile(path.join(__dirname, './html/sub_tab.html'))
        resolve(subWin.id)
    })
}

function about(focusedWin) {
    let cwin = new BrowserWindow({
        title: '关于',
        parent: focusedWin,
        modal: true,
        autoHideMenuBar: true,
        width: 500,
        height: 420,
        webPreferences: {
            nodeIntegration: true
        }
    })
    cwin.loadFile(`${path.join(__dirname, './html/about.html')}`)
    cwin.show()
}

function openSavedSubWin(menuItem, focusedWin) {
    let cwin = new BrowserWindow({
        title: '打开',
        parent: focusedWin,
        modal: true,
        autoHideMenuBar: true,
        width: 1000,
        height: 586,
        webPreferences: {
            nodeIntegration: true
        }
    })
    cwin.loadFile(`${path.join(__dirname, './html/saved_sub.html')}`)
    cwin.show()
}

function openPublishWin(menuItem, focusedWin) {
    
}