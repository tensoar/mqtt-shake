const log4js = require("log4js")
const config = require('../config.json')

log4js.configure({
    appenders:{
        file: {
            type: 'file',
            filename: 'mqtt_sub.log',
            maxLogSize: 5 * 1024 * 1024, // 单个文件最大5M
            backups: 5, // 保留5个备份
            compress: true, // 备份压缩
            encoding: 'utf-8',
            mode: 0o0640,
            flags: 'w+'
        },
        out: {
            type: 'stdout'
        }
    },
    categories: {
        default: { appenders: ['file'], level: config.level}
    }
})
// const logger = log4js.getLogger('mqtt_sub')
// logger.level = config.logLevel

module.exports = log4js
