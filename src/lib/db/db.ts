import * as path from "path";
import * as os from "os";

import { v1 as uuidV1 } from "uuid";
import * as Sqlite from "better-sqlite3";
import Connection from "../entity/Connection";

// import Realm from "realm";

// Realm.defaultPath = path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'mqtt-suber', 'db.realm');

// export const SchemaName = {
//     Connection: 'Connection',
//     Subscription: 'Subscrption',
//     GPBFile: 'GpbFile'
// }

// type PropertyType = 'string' | 'objectId' | 'int' | 'float' | 'double';

// export const Schema: Record<string, {name: string, properties: Record<string, PropertyType>}> = {
//     Connection: {
//         name: SchemaName.Connection,
//         properties: {
//             id: 'string',
//             alias: 'string',
//             host: 'string',
//             port: 'int'
//         },
//     },
//     Subscription: {
//         name: SchemaName.Subscription,
//         properties: {
//             id: 'string',
//             alias: 'string',
//             topic: 'string',
//             qos: 'int',
//             payloadType: 'string',
//             gpbFileId: 'string',
//             connectionId: 'string',
//         },
//     },
//     GpbFile: {
//         name: SchemaName.GPBFile,
//         properties: {
//             id: 'string',
//             alias: 'string',
//             path: 'string'
//         },
//     },
// };


// class Db {
//     public static readonly realm: Realm = new Realm({
//         schemaVersion: 0,
//         schema: [
//             Schema[SchemaName.Connection],
//             Schema[SchemaName.GPBFile],
//             Schema[SchemaName.Subscription],
//         ],
//     });
// }
console.log('db path: ', path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'mqtt-suber', 'mqtt.db'))
class Db {
    private static readonly localDb = new Sqlite.default(path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'mqtt-suber', 'mqtt.db'));
    static initDb() {
        this.localDb.exec(
            `create table IF NOT EXISTS connection(
                id CHAR(128) PRIMARY KEY NOT NULL,
                alias TEXT,
                host CHAR(128),
                port INT
            );create table IF NOT EXISTS gpbfile(
                id CHAR(128) PRIMARY KEY NOT NULL,
                alias TEXT,
                path TEXT
            );
            create table IF NOT EXISTS gpbfile(
                id CHAR(128) PRIMARY KEY NOT NULL,
                alias TEXT,
                topic TEXT,
                qos INT,
                payloadType CHAR(20),
                gpbFileId CHAR(128),
                connectionId CHAR(128)
            );
            `
        )
    }
    
    static insertConnection(connection: Partial<Connection>) {
        const stmt = this.localDb.prepare(`insert into connection(id, alias, host, port) values (?, ?, ?, ?)`);
        const result = stmt.run(
            connection.id || uuidV1(),
            connection.alias || `${connection.host}:${connection.port}`,
            connection.host,
            connection.port
        );
        console.log(result);
        return result;
    }

    static getAllConnections() {
        const stmt = this.localDb.prepare(`select * from connection`);
        const connections: Connection[] = [];
        for (const record of stmt.iterate()) {
            connections.push(record);
        }
        return connections;
    }
}

Db.initDb();

export default Db;