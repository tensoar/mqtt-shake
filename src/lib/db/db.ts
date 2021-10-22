import * as path from "path";
import * as os from "os";

import { v1 as uuidV1 } from "uuid";
import NedbDataBase from '@seald-io/nedb';

import Connection from "../entity/Connection";

class Db {
    private static readonly localDb: {connection: NedbDataBase, gpbFile: NedbDataBase, subscription: NedbDataBase} = {
        connection: new NedbDataBase({filename: path.join(this.getStorageFolder(), 'connection.db'), autoload: true}),
        gpbFile: new NedbDataBase({filename: path.join(this.getStorageFolder(), 'gpb.db'), autoload: true}),
        subscription: new NedbDataBase({filename: path.join(this.getStorageFolder(), 'subscrption.db'), autoload: true})
    };
    
    static getStorageFolder() {
        return path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'mqtt-suber');
    }
    
    static async insertConnection(connection: Connection): Promise<Connection> {
        return new Promise((resolve, reject) => {
            this.localDb.connection.insert(connection, (err, newDoc) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(newDoc);
                }
            })
        })
    }

    static async updateConnection(connection: Connection): Promise<number> {
        return new Promise((resolve, reject) => {
            this.localDb.connection.update({id: connection.id}, connection, {}, (err: any, num: number) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(num);
                }
            });
        });
    }

    static getAllConnections(): Promise<Connection[]> {
        console.log('connection storage folder = ',  path.join(this.getStorageFolder(), 'connection.db'));
        return new Promise((resolve, reject) => {
            this.localDb.connection.find({}, (err: any, docs: Connection[]) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(docs);
                }
            })
        })
    }

    static deleteConnectionById(id: string) {
        return new Promise((resolve, reject) => {
            this.localDb.connection.remove({id}, {}, (err, num) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(num);
                }
            });
        });
    }

    static findOneConnection(cond: Partial<Connection>): Promise<Connection> {
        return new Promise((resolve, reject) => {
            this.localDb.connection.findOne(cond, (err, doc) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(doc);
                }
            })
        });
    }
}

export default Db;