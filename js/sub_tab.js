const fs = require("fs")

const mqtt = require('mqtt')
const gpb = require('protobufjs')
const moment = require('moment')
const {remote, ipcRenderer} = require('electron')

const storage = require('../js/storage')

const $ = layui.$
const layer = layui.layer
const messageArea = $("#message")
const connectedMqtt = false

async function init(msg) {
    // const subOption = await storage.getTemp()
    const subOption = msg
    // alert(JSON.stringify(subOption))
    await storage.cleanTemp()
    $("#note").attr('value' , subOption.note)
    $("#broker").attr('value' , `${subOption.ip}:${subOption.port}`)
    $("#topic").attr('value', subOption.topic)
    $("title").html(subOption.topic)

    let pt = {}
    if (fs.existsSync(subOption.proto_topic_file_path)) {
        try {
            let jsonData = fs.readFileSync(subOption.proto_topic_file_path, {encoding: 'utf8'})
            pt = JSON.parse(jsonData)
        } catch (e) {
            alert(JSON.stringify(e))
            pt = {}
        }
    }

    mqttBrokerUrl = `mqtt://${subOption.ip}`
    mqttOPtions = {
        clientId: `mqtt_sub_${new Date().getTime()}_${Math.floor(Math.random() * 1000)}`,
        clean: false, // persistent subscribed topic QOS1 and QOS2
        username: '',
        password: '',
        port: subOption.port || 1883
    }
    mqttClient = mqtt.connect(mqttBrokerUrl, mqttOPtions)
    mqttClient.on('connect', function() {
        layer.msg('mqtt连接成功...', {icon: 6})
        // connectedMqtt = true
        mqttClient.subscribe(subOption.topic, function (err) {
            if (err) {
                layer.msg('订阅失败...', {icon: 5})
            } else {
                layer.msg('订阅成功...', {icon: 6})
            }
        })
    })
    mqttClient.on('message', function (topic, message) {
        switch (subOption.encryption) {
            case 'gpb':
                if (!fs.existsSync(subOption.protocol_file_path)) {
                    alert(`文件不存在: ${subOption.protocol_file_path}`)
                }
                if (!fs.existsSync(subOption.proto_topic_file_path) || !pt) {
                    alert(`文件不存在: ${subOption.protocol_topic_file_path}`)
                }
                try {
                    // loadMsg(msgRoot, 'meas', decodeGpb(message))
                    gpb.load(subOption.protocol_file_path, (err, msgRoot) => {
                        ptKey = ""
                        for (let key of Object.keys(pt)) {
                            try {
                                let reg = new RegExp(key)
                                if (reg.test(topic)) {
                                    ptKey = key
                                    break
                                }
                            } catch (e) {
                                alert(JSON.stringify(e))
                            }
                        }
                        if (ptKey === "") {
                            layer.msg('没有匹配到与主题一致的消息体，请检查映射文件', {icon: 5})
                        } else {
                            typeRoot = msgRoot.lookupType(pt[ptKey])
                            loadMsg(JSON.stringify(typeRoot.toObject(typeRoot.decode(message)), null, 4))
                        }
                    })
                } catch(e) {
                    layer.msg('解析GPB失败...', {icon: 5})
                    alert(e)
                    loadMsg(message.toString())
                }
                break
            case 'json':
                try {
                    loadMsg(JSON.stringify(JSON.parse(message.toString()), null, 4))
                } catch (e) {
                    layer.msg('解析JSON失败...', {icon: 5})
                    loadMsg(message.toString())
                }
            case 'text':
                loadMsg(message.toString())
                break
            default:
                loadMsg(message.toString())
        }
    })
}

function decodeGpb(msgRoot, typeName, msg) {
    typeRoot = msgRoot.lookupType(typeName)
    return typeRoot.toObject(typeRoot.decode(msg))
}

function loadMsg(msg) {
    spiltLine = `------------------${moment().format('YYYY-MM-DD hh:mm:ss a')}------------------------`
    messageArea.append(`\n${spiltLine}\n${msg}`)
    // messageArea.attr('rows', i)
    messageArea.scrollTop(messageArea[0].scrollHeight)
}

ipcRenderer.on(`init${remote.getCurrentWindow().id}`, (event, msg) => {
    init(msg)
})