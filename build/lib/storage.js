"use strict";

var path = require("path");

var fs = require("fs");

var Nedb = require("nedb");

var storageFolder = path.join(process.env.HOME || process.env.USERPROFILE, 'mqtter');
var subDbFile = path.join(storageFolder, 'sub.db');
var gpbDbFile = path.join(storageFolder, 'gpb_file.db');

if (!fs.existsSync(storageFolder)) {
  try {
    fs.mkdirSync(storageFolder);
  } catch (e) {
    alert("\u521B\u5EFA\u7F13\u5B58\u76EE\u5F55\u5931\u8D25:".concat(storageFolder, ",\u7A0B\u5E8F\u53EF\u80FD\u65E0\u6CD5\u6B63\u5E38\u8FD0\u884C,\u8BF7\u68C0\u67E5\u54CD\u5E94\u6743\u9650..."));
  }
}

var subDb = new Nedb({
  filename: subDbFile,
  autoload: true
});
var gpbDb = new Nedb({
  filename: gpbDbFile,
  autoload: true
});
var subDbSync = {};
var gpbDbSync = {};

subDbSync.findOneSync = function (condition, options) {
  return findOne(subDb, condition, options);
};

subDbSync.findAllSync = function (condition, options) {
  return findAll(subDb, condition, options);
};

subDbSync.findManySync = function (condition, options) {
  return findMany(subDb, condition, options);
};

subDbSync.updateSync = function (condition, updates) {
  return update(subDb, condition, updates);
};

subDbSync.removeSync = function (condition) {
  return remove(subDb, condition);
};

subDbSync.insertSync = function (doc) {
  return insert(subDb, doc);
};

gpbDbSync.findOneSync = function (condition, options) {
  return findOne(gpbDb, condition, options);
};

gpbDbSync.findAllSync = function (condition, options) {
  return findAll(gpbDb, condition, options);
};

gpbDbSync.findManySync = function (condition, options) {
  return findMany(gpbDb, condition, options);
};

gpbDbSync.updateSync = function (condition, updates) {
  return update(gpbDb, condition, updates);
};

gpbDbSync.removeSync = function (condition) {
  return remove(gpbDb, condition);
};

gpbDbSync.insertSync = function (doc) {
  return insert(gpbDb, doc);
};

console.log('subDb = ', subDb);

function findAll(db, options) {
  return new Promise(function (resolve, reject) {
    db.find({}, options, function (err, docs) {
      if (err) {
        // alert(JSON.stringify(err))
        resolve([]);
      } else {
        resolve(docs);
      }
    });
  });
}

function findOne(db, condition, options) {
  return new Promise(function (resolve, reject) {
    db.findOne(condition, options, function (err, docs) {
      if (err) {
        resolve(null);
      } else {
        resolve(docs);
      }
    });
  });
}

function findMany(db, condition, options) {
  return new Promise(function (resolve, reject) {
    db.find(condition, options, function (err, docs) {
      if (err) {
        resolve(null);
      } else {
        resolve(docs);
      }
    });
  });
}

function update(db, condition, updates) {
  return new Promise(function (resolve, reject) {
    db.update(condition, updates, {
      multi: true,
      returnUpdatedDocs: true
    }, function (err, docs) {
      if (err) {
        resolve([]);
      } else {
        resolve(docs);
      }
    });
  });
}

function remove(db, condition) {
  return new Promise(function (resolve, reject) {
    db.remove(condition, {
      multi: true
    }, function (err, num) {
      if (err) {
        resolve(0);
      } else {
        resolve(num);
      }
    });
  });
}

function insert(db, doc) {
  return new Promise(function (resolve, reject) {
    db.insert(doc, function (err, newDoc) {
      if (err) {
        alert(err);
        resolve(doc instanceof Array ? [] : null);
      } else {
        resolve(newDoc);
      }
    });
  });
}

module.exports = {
  subDb: subDbSync,
  gpbDb: gpbDbSync
};