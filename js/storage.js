const path = require("path")
const fs = require("fs")

const Nedb = require("nedb")

const storageFolder = path.join(process.env.HOME || process.env.USERPROFILE, '.mqtt_sub')
if (!fs.existsSync(storageFolder)) {
    try {
        fs.mkdirSync(storageFolder);
    } catch(e) {
        alert(`创建缓存目录失败:${storageFolder}`)
    }
}

const mainDb = new Nedb({filename:  path.join(storageFolder, 'sub.sto'), autoload: true})
const tempDb = new Nedb({filename: path.join(storageFolder, 'temp.sto'), autoload: true})

function getAllSub() {
    return new Promise((resolve, reject) => {
        mainDb.find({}, (err, docs) => {
            if (err) {
                alert(JSON.stringify(err))
                resolve([])
            }else {
                resolve(docs)
            }
        })
    })
}

function getSubWithCondition(condition) {
    return new Promise((resolve, reject) => {
        mainDb.find(condition, (err, result) => {
            if (err) {
                resolve([])
            }else {
                resolve(result)
            }
        })
    })
}

function addSub(obj) {
    return new Promise((resolve, reject) => {
        mainDb.insert({
            note: obj.note || "",
            ip: obj.ip,
            port: obj.port,
            topic: obj.topic,
            qos: obj.qos || 1,
            encryption: obj.encryption || 'json',
            protocol_file_path: obj.protocol_file_path || "",
            proto_topic_file_path: obj.proto_topic_file_path || ""
        }, (err, newDoc) => {
            if (err) {
                resolve({})
            }else {
                resolve(newDoc)
            }
        })
    })
}

function deleteSub(id) {
    return new Promise((resolve, reject) => {
        mainDb.remove({_id: id}, {}, (err, numRemoved) => {
            if (err) {
                resolve(0)
            }else {
                resolve(numRemoved)
            }
        })
    })
}

function updateSubById(con, opts) {
    return new Promise((resolve, reject) => {
        mainDb.update(con, opts, {multi: true}, (err, num) => {
            if (err) {
                resolve(-1)
            } else {
                resolve(num)
            }
        })
    })
}

function addToTemp(obj) {
    return new Promise((resolve, reject) => {
        // alert(JSON.stringify(obj))
        tempDb.insert({
            note: obj.note || "",
            ip: obj.ip,
            port: obj.port,
            topic: obj.topic,
            qos: obj.qos || 1,
            encryption: obj.encryption || 'json',
            protocol_file_path: obj.protocol_file_path || ""
        }, (err, newDoc) => {
            // alert(err)
            // alert(newDoc)
            if (err) {
                resolve({})
            }else {
                resolve(newDoc)
            }
        })
    })
}

function batchAddToTemp(objs) {
    return new Promise((resolve, reject) => {
        // alert(JSON.stringify(obj))
        tempDb.insert(objs, (err, newDoc) => {
            // alert(err)
            // alert(newDoc)
            if (err) {
                resolve({})
            }else {
                resolve(newDoc)
            }
        })
    })
}

function addToTempSync(obj, cb) {
    tempDb.insert({
        note: obj.note || "",
        ip: obj.ip,
        port: obj.port,
        topic: obj.topic,
        qos: obj.qos || 1,
        encryption: obj.encryption || 'json',
        protocol_file_path: obj.protocol_file_path || ""
    }, (err, newDoc) => {
        // alert(err)
        // alert(newDoc)
        if (err) {
            cb(err, null)
        }else {
            cb(null, newDoc)
        }
    })
}

function getTemp() {
    return new Promise((resolve, reject) => {
        tempDb.find({}, (err, docs) => {
            if (err) {
                resolve([])
            }else {
                if (docs.length >= 1) {
                    resolve(docs[0])
                } else {
                    resolve(null)
                }
            }
        })
    })
}

function cleanTemp() {
    return new Promise((resolve, reject) => {
        tempDb.remove({}, {}, (err, numRemoved) => {
            if (err) {
                resolve(0)
            }else {
                resolve(numRemoved)
            }
        })
    })
}

async function test(){
    // let re = await addSub({
    //     ip: "192.179.1.1",
    //     port: 1080,
    //     topic: 'test',
    //     qos: 1,
    //     encryption: 'json',
    //     protocol_file_path: ""
    // })
    await addToTemp({
        a: 1,
        b: ""
    }).catch(e => console.log(e))
    // console.log(re)
}
module.exports = {
    getAllSub: getAllSub,
    getSubWithCondition,
    addSub: addSub,
    deleteSub: deleteSub,
    addToTemp: addToTemp,
    getTemp: getTemp,
    cleanTemp: cleanTemp,
    batchAddToTemp: batchAddToTemp,
    updateSubById: updateSubById
}