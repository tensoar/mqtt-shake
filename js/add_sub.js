const {remote, ipcRenderer} = require('electron')

const storage = require('../js/storage')

const form = layui.form
const $ = layui.$
const layer = layui.layer

let protoFilePath = ''
let protoTopicFilePath = ''

async function saveSub(option) {
    let subs = await storage.getSubWithCondition({
        ip: option.ip,
        topic: option.topic,
        encryption: option.encryption
    })
    if (subs.length > 0) {
        for (let sub of subs) {
            await storage.deleteSub(sub._id)
        }
    }
    await storage.addSub(option)
}

form.on('submit(submit)', async data => {
    // parent.layer.close(index)
    if (data.encryption === 'gpb' && protoFileData == null) {
        layer.alert('未选择proto文件', {icon: 2})
    } else if (data.encryption === 'gpb' && protoTopicFilePath == null) {
        layer.alert('未选择主题-消息体映射文件')
    } else {
        // alert(JSON.stringify(data))
        data.field.protocol_file_path = protoFilePath
        data.field.proto_topic_file_path = protoTopicFilePath
        layer.alert(JSON.stringify(data.field))
        // alert(data.field.new_win)
        // data.field.port = 1883
        // await storage.addToTemp(data.field).catch(e => alert(e))
        $('.layui-btn').addClass('layui-btn-disabled').attr('disabled', 'true')
        saveSub(data.field)
        let inNewWin = 'n'
        if (data.field.new_win === 'on') {
            inNewWin = 'y'
            data.field.new_win = undefined
        }
        ipcRenderer.send('open_sub', [data.field], inNewWin)
    }
})

form.on('select(encryption)', (data) => {
    if (data.value === 'gpb') {
        $('#chose_proto').show()
    } else {
        // protoFileData = null
        protoFilePath = ''
        $('#chose_proto').hide()
    }
})

form.on('submit(upload_proto)', (data) => {
    const dialogOptions = {
        title: '选择proto文件',
        properties: ['openFile']
    }
    remote.dialog.showOpenDialog(dialogOptions, fullFilePath => {
        protoFilePath = fullFilePath
        $('#file_name').text(`${protoFilePath}`)
    })
})

form.on('submit(upload_proto_topic)', (data) => {
    const dialogOptions = {
        title: '选择proto_topic映射文件',
        properties: ['openFile']
    }
    remote.dialog.showOpenDialog(dialogOptions, fullFilePath => {
        alert(fullFilePath)
        protoTopicFilePath = fullFilePath
        $('#json_file_name').text(`${protoTopicFilePath}`)
    })
})

ipcRenderer.on('close_add_sub', event => {
    remote.getCurrentWindow().close()
})