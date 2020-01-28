const fs = require('fs')
const path = require('path')
const logger = require('./logger').getLogger('config')

const configPath = path.join(__dirname, '../config.json')

let config = {}

function readConfigFile() {
    try {
        config = JSON.parse(fs.readFileSync(configPath, 'utf-8'))
    }catch (e) {
        logger.error('read config file falied ...')
    }
}

readConfigFile()

module.exports = config