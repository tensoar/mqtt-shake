const {ipcRenderer, remote} = require('electron')

function newSub() {
    ipcRenderer.send('new_sub', remote.getCurrentWindow().id)
}

function openSub() {
    ipcRenderer.send('open_saved_sub', remote.getCurrentWindow().id)
}