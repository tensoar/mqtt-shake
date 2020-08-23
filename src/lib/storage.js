const path = require("path");
const fs = require("fs");

const Nedb = require("nedb");

const storageFolder = path.join(process.env.HOME || process.env.USERPROFILE, 'mqtter');
const subDbFile = path.join(storageFolder, 'sub.db');
const gpbDbFile = path.join(storageFolder, 'gpb_file.db');

if (!fs.existsSync(storageFolder)) {
    try {
        fs.mkdirSync(storageFolder);
    } catch(e) {
        alert(`创建缓存目录失败:${storageFolder},程序可能无法正常运行,请检查响应权限...`);
    }
}

const subDb = new Nedb({filename:  subDbFile, autoload: true});
const gpbDb = new Nedb({filename: gpbDbFile, autoload: true});

const subDbSync = {};
const gpbDbSync = {};

subDbSync.findOneSync = (condition, options) => findOne(subDb, condition, options);
subDbSync.findAllSync = (condition, options) => findAll(subDb, condition, options);
subDbSync.findManySync = (condition, options) => findMany(subDb, condition, options);
subDbSync.updateSync = (condition, updates) => update(subDb, condition, updates);
subDbSync.removeSync = (condition) => remove(subDb, condition);
subDbSync.insertSync = (doc) => insert(subDb, doc);

gpbDbSync.findOneSync = (condition, options) => findOne(gpbDb, condition, options);
gpbDbSync.findAllSync = (condition, options) => findAll(gpbDb, condition, options);
gpbDbSync.findManySync = (condition, options) => findMany(gpbDb, condition, options);
gpbDbSync.updateSync = (condition, updates) => update(gpbDb, condition, updates);
gpbDbSync.removeSync = (condition) => remove(gpbDb, condition);
gpbDbSync.insertSync = (doc) => insert(gpbDb, doc);
console.log('subDb = ', subDb)

function findAll(db, options) {
    return new Promise((resolve, reject) => {
        db.find({}, options, (err, docs) => {
            if (err) {
                // alert(JSON.stringify(err))
                resolve([])
            }else {
                resolve(docs)
            }
        })
    })
}

function findOne(db, condition, options) {
    return new Promise((resolve, reject) => {
        db.findOne(condition, options, (err, docs) => {
            if (err) {
                resolve(null);
            }else {
                resolve(docs);
            }
        })
    })
}

function findMany(db, condition, options) {
    return new Promise((resolve, reject) => {
        db.find(condition, options, (err, docs) => {
            if (err) {
                resolve(null);
            }else {
                resolve(docs);
            }
        })
    })
}

function update(db, condition, updates) {
    return new Promise((resolve, reject) => {
        db.update(condition, updates, {multi: true, returnUpdatedDocs: true}, (err, docs) => {
            if (err) {
                resolve([]);
            } else {
                resolve(docs);
            }
        })
    })
}

function remove(db, condition) {
    return new Promise((resolve, reject) => {
        db.remove(condition, {multi: true}, (err, num) => {
            if (err) {
                resolve(0);
            } else {
                resolve(num);
            }
        })
    })
}

function insert(db, doc) {
    return new Promise((resolve, reject) => {
        db.insert(doc, (err, newDoc) => {
            if (err) {
                alert(err);
                resolve(doc instanceof Array ? []: null);
            } else {
                resolve(newDoc);
            }
        })
    })
}

module.exports = {
    subDb: subDbSync,
    gpbDb: gpbDbSync
}