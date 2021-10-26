import * as path from "path";
import * as os from "os";

import { v1 as uuidV1 } from "uuid";
import NedbDataBase from '@seald-io/nedb';

import Connection from "../entity/Connection";
import GPBFile from "../entity/GPBFile";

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
            });
        });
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

    static async  getAllConnections(): Promise<Connection[]> {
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

    static async  deleteConnectionById(id: string) {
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

    static async findOneConnection(cond: Partial<Connection>): Promise<Connection> {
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

    static async findManyGpbFiles(cond: Partial<GPBFile>): Promise<GPBFile[]> {
        return new Promise((resolve, reject) => {
            this.localDb.gpbFile.find(cond, (err: any, docs: GPBFile[]) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(docs);
                }
            })
        });
    }

    static async findOneGpbFiles(cond: Partial<GPBFile>): Promise<GPBFile[]> {
        return new Promise((resolve, reject) => {
            this.localDb.gpbFile.findOne(cond, (err: any, docs: GPBFile[]) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(docs);
                }
            })
        });
    }

    static async deleteGpbFiles(cond: Partial<GPBFile>): Promise<number> {
        return new Promise((resolve, reject) => {
            this.localDb.gpbFile.remove(cond, {multi: true},(err: any, n: number) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(n);
                }
            })
        });
    }

    static async addGpFile(gpbFile: GPBFile) {
        return new Promise((resolve, reject) => {
            this.localDb.gpbFile.insert(gpbFile, (err, newDoc) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(newDoc);
                }
            });
        });
    }
}

export default Db;